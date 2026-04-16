// MCP-Style Tool Interface for 6:10 Assistant Agent
// Each tool has a name, description, parameters schema, and execute function

import {
  OVERNIGHT_EVENTS,
  DRONE_PATROLS,
  INCIDENT_CLUSTERS,
  SITE_ZONES,
  WEATHER_DATA,
  type OvernightEvent,
  type DronePatrol,
  type IncidentCluster,
  type SiteZone,
} from '@/data/overnight-events';

export interface MCPTool {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, { type: string; description: string; enum?: string[] }>;
    required?: string[];
  };
  execute: (params: Record<string, unknown>) => Promise<MCPToolResult>;
}

export interface MCPToolResult {
  success: boolean;
  data: unknown;
  toolName: string;
  executionTime_ms: number;
  summary: string;
}

export interface AgentThought {
  id: string;
  timestamp: string;
  type: 'reasoning' | 'tool_call' | 'tool_result' | 'conclusion' | 'uncertainty';
  content: string;
  toolName?: string;
  toolParams?: Record<string, unknown>;
  toolResult?: MCPToolResult;
}

export interface AgentInvestigation {
  id: string;
  clusterId: string;
  thoughts: AgentThought[];
  conclusion: string;
  confidence: number;
  recommendation: string;
  startTime: string;
  endTime?: string;
  status: 'in_progress' | 'completed';
}

// ============ TOOL DEFINITIONS (MCP-Style) ============

const queryEventsTool: MCPTool = {
  name: 'query_events',
  description: 'Query overnight security events by type, severity, zone, or time range. Returns matching events with full details.',
  parameters: {
    type: 'object',
    properties: {
      type: { type: 'string', description: 'Filter by event type', enum: ['fence_alert', 'vehicle_detection', 'badge_swipe_fail', 'badge_swipe_ok', 'drone_patrol', 'motion_detected', 'door_access', 'equipment_alert'] },
      severity: { type: 'string', description: 'Filter by severity level', enum: ['low', 'medium', 'high', 'critical'] },
      zone: { type: 'string', description: 'Filter by zone ID (e.g., block-c, gate-3)' },
      timeRange: { type: 'string', description: 'Time range in format "HH:MM-HH:MM" (24h, local)' },
    },
  },
  execute: async (params) => {
    const start = Date.now();
    let results = [...OVERNIGHT_EVENTS];
    if (params.type) results = results.filter(e => e.type === params.type);
    if (params.severity) results = results.filter(e => e.severity === params.severity);
    if (params.zone) results = results.filter(e => e.zone === params.zone);
    return {
      success: true,
      data: results,
      toolName: 'query_events',
      executionTime_ms: Date.now() - start + Math.random() * 50,
      summary: `Found ${results.length} events matching criteria.`,
    };
  },
};

const getZoneInfoTool: MCPTool = {
  name: 'get_zone_info',
  description: 'Get detailed information about a specific site zone including risk level, access requirements, and recent activity.',
  parameters: {
    type: 'object',
    properties: {
      zoneId: { type: 'string', description: 'The zone ID to look up (e.g., block-c, gate-3, cp-1)' },
    },
    required: ['zoneId'],
  },
  execute: async (params) => {
    const start = Date.now();
    const zone = SITE_ZONES.find(z => z.id === params.zoneId);
    const zoneEvents = OVERNIGHT_EVENTS.filter(e => e.zone === params.zoneId);
    return {
      success: !!zone,
      data: zone ? { zone, recentEvents: zoneEvents, eventCount: zoneEvents.length } : null,
      toolName: 'get_zone_info',
      executionTime_ms: Date.now() - start + Math.random() * 30,
      summary: zone ? `Zone "${zone.name}" (${zone.riskLevel} risk): ${zoneEvents.length} events tonight.` : `Zone "${params.zoneId}" not found.`,
    };
  },
};

const getDronePatrolTool: MCPTool = {
  name: 'get_drone_patrol',
  description: 'Get drone patrol details including route, findings, and coverage. Can query by patrol ID or by zone coverage.',
  parameters: {
    type: 'object',
    properties: {
      patrolId: { type: 'string', description: 'Specific patrol ID (e.g., patrol-001)' },
      zone: { type: 'string', description: 'Find patrols that covered a specific zone' },
    },
  },
  execute: async (params) => {
    const start = Date.now();
    let results: DronePatrol[] = [];
    if (params.patrolId) {
      const patrol = DRONE_PATROLS.find(p => p.id === params.patrolId);
      if (patrol) results = [patrol];
    } else if (params.zone) {
      results = DRONE_PATROLS.filter(p => p.coverageZones.includes(params.zone as string));
    } else {
      results = DRONE_PATROLS;
    }
    return {
      success: results.length > 0,
      data: results,
      toolName: 'get_drone_patrol',
      executionTime_ms: Date.now() - start + Math.random() * 40,
      summary: `Found ${results.length} drone patrol(s). ${results.map(r => `${r.droneId}: ${r.findings.length} findings`).join('; ')}`,
    };
  },
};

const correlateEventsTool: MCPTool = {
  name: 'correlate_events',
  description: 'Analyze temporal and spatial correlation between events. Returns correlation score and explanation.',
  parameters: {
    type: 'object',
    properties: {
      eventIds: { type: 'string', description: 'Comma-separated event IDs to correlate (e.g., "evt-001,evt-003,evt-004")' },
    },
    required: ['eventIds'],
  },
  execute: async (params) => {
    const start = Date.now();
    const ids = (params.eventIds as string).split(',').map(s => s.trim());
    const events = OVERNIGHT_EVENTS.filter(e => ids.includes(e.id));

    // Compute temporal spread
    const times = events.map(e => new Date(e.timestamp).getTime());
    const timeSpan = Math.max(...times) - Math.min(...times);
    const timeSpanMinutes = timeSpan / 60000;

    // Compute spatial proximity
    const zones = Array.from(new Set(events.map(e => e.zone)));
    const adjacentZones: Record<string, string[]> = {
      'perimeter-west': ['gate-3', 'block-c'],
      'gate-3': ['perimeter-west', 'block-c'],
      'block-c': ['gate-3', 'perimeter-west', 'cp-1'],
      'cp-1': ['block-c', 'block-b'],
      'block-b': ['cp-1', 'gate-2'],
    };

    let spatialScore = 0;
    for (const z of zones) {
      for (const z2 of zones) {
        if (z !== z2 && adjacentZones[z]?.includes(z2)) spatialScore += 0.3;
      }
    }
    spatialScore = Math.min(spatialScore, 1);

    const temporalScore = timeSpanMinutes < 30 ? 0.9 : timeSpanMinutes < 60 ? 0.7 : timeSpanMinutes < 120 ? 0.5 : 0.3;
    const correlationScore = (temporalScore * 0.5 + spatialScore * 0.5);

    return {
      success: true,
      data: {
        events: events.map(e => ({ id: e.id, type: e.type, zone: e.zone, time: e.timestamp })),
        correlationScore: Math.round(correlationScore * 100) / 100,
        temporalScore,
        spatialScore,
        timeSpanMinutes: Math.round(timeSpanMinutes),
        zones,
        analysis: correlationScore > 0.6
          ? 'Strong correlation: Events are closely related in time and space.'
          : correlationScore > 0.4
          ? 'Moderate correlation: Events share some temporal or spatial proximity.'
          : 'Weak correlation: Events appear largely independent.',
      },
      toolName: 'correlate_events',
      executionTime_ms: Date.now() - start + Math.random() * 60,
      summary: `Correlation score: ${Math.round(correlationScore * 100)}%. Time span: ${Math.round(timeSpanMinutes)} minutes across ${zones.length} zone(s).`,
    };
  },
};

const checkBadgeTool: MCPTool = {
  name: 'check_badge',
  description: 'Look up badge holder information, access history, and authorization status.',
  parameters: {
    type: 'object',
    properties: {
      badgeId: { type: 'string', description: 'Badge ID to look up (e.g., R-4421)' },
    },
    required: ['badgeId'],
  },
  execute: async (params) => {
    const start = Date.now();
    // Simulated badge database
    const badges: Record<string, unknown> = {
      'R-4421': {
        holder: 'Vikram Rao',
        type: 'contractor',
        status: 'expired',
        company: 'Raj Maintenance Services',
        expiry: '2026-03-15',
        department: 'Maintenance',
        accessZones: ['block-b', 'block-d', 'gate-1', 'gate-2'],
        neverAuthorized: ['block-c', 'cp-1'],
        lastValidEntry: '2026-03-10T14:30:00Z',
        notes: 'Contract ended March 2026. Badge should have been collected. Former maintenance technician with knowledge of Block B and D layouts.',
      },
      'M-2201': {
        holder: 'Suresh Kumar',
        type: 'contractor',
        status: 'active',
        company: 'NightServ Maintenance',
        expiry: '2026-12-31',
        department: 'External Maintenance',
        accessZones: ['gate-2', 'block-b'],
        lastValidEntry: '2026-04-16T01:12:00Z',
        notes: 'Scheduled weekly maintenance crew lead.',
      },
      'A-1102': {
        holder: 'Priya Singh',
        type: 'employee',
        status: 'active',
        department: 'IT',
        accessZones: ['block-a', 'gate-1'],
        lastValidEntry: '2026-04-16T03:15:00Z',
        notes: 'Night IT support. Authorized for server room access.',
      },
    };
    const badge = badges[params.badgeId as string];
    return {
      success: !!badge,
      data: badge || null,
      toolName: 'check_badge',
      executionTime_ms: Date.now() - start + Math.random() * 20,
      summary: badge ? `Badge ${params.badgeId}: ${(badge as Record<string, unknown>).holder} (${(badge as Record<string, unknown>).status})` : `Badge ${params.badgeId} not found in database.`,
    };
  },
};

const getWeatherTool: MCPTool = {
  name: 'get_weather',
  description: 'Get weather conditions for the site at a given time. Useful for correlating environmental factors with sensor alerts.',
  parameters: {
    type: 'object',
    properties: {
      timestamp: { type: 'string', description: 'ISO timestamp or "current"' },
    },
  },
  execute: async (params) => {
    const start = Date.now();
    return {
      success: true,
      data: WEATHER_DATA,
      toolName: 'get_weather',
      executionTime_ms: Date.now() - start + Math.random() * 10,
      summary: `Weather: ${WEATHER_DATA.conditions}, Wind ${WEATHER_DATA.windSpeed_kmh} km/h (gusts ${WEATHER_DATA.windGust_kmh} km/h), Temp ${WEATHER_DATA.temp_c}C, Visibility ${WEATHER_DATA.visibility_km}km.`,
    };
  },
};

const assessRiskTool: MCPTool = {
  name: 'assess_risk',
  description: 'Perform a risk assessment for a cluster of events. Considers severity, zone risk levels, temporal patterns, and environmental factors.',
  parameters: {
    type: 'object',
    properties: {
      clusterId: { type: 'string', description: 'Cluster ID to assess' },
    },
    required: ['clusterId'],
  },
  execute: async (params) => {
    const start = Date.now();
    const cluster = INCIDENT_CLUSTERS.find(c => c.id === params.clusterId);
    if (!cluster) {
      return {
        success: false,
        data: null,
        toolName: 'assess_risk',
        executionTime_ms: Date.now() - start,
        summary: `Cluster ${params.clusterId} not found.`,
      };
    }
    const events = OVERNIGHT_EVENTS.filter(e => cluster.eventIds.includes(e.id));
    const zones = Array.from(new Set(events.map(e => e.zone)));
    const zoneInfos = zones.map(z => SITE_ZONES.find(sz => sz.id === z)).filter(Boolean) as SiteZone[];
    const maxZoneRisk = zoneInfos.reduce((max, z) => {
      const order = { low: 1, medium: 2, high: 3 };
      return order[z.riskLevel] > order[max] ? z.riskLevel : max;
    }, 'low' as 'low' | 'medium' | 'high');

    const severityScores = { low: 1, medium: 2, high: 3, critical: 4 };
    const avgSeverity = events.reduce((sum, e) => sum + severityScores[e.severity], 0) / events.length;

    const riskScore = Math.min(
      (avgSeverity / 4) * 0.3 +
      (severityScores[maxZoneRisk] / 3) * 0.3 +
      (events.length / 10) * 0.2 +
      (cluster.aiConfidence > 0.8 ? 0.1 : 0.2) * 1.0,
      1.0
    );

    return {
      success: true,
      data: {
        clusterId: cluster.id,
        clusterName: cluster.name,
        riskScore: Math.round(riskScore * 100) / 100,
        riskLevel: riskScore > 0.7 ? 'critical' : riskScore > 0.5 ? 'high' : riskScore > 0.3 ? 'medium' : 'low',
        factors: {
          avgEventSeverity: Math.round(avgSeverity * 100) / 100,
          maxZoneRisk,
          eventCount: events.length,
          aiConfidence: cluster.aiConfidence,
          hasUnresolvedEvents: events.some(e => !e.resolved),
        },
        recommendation: cluster.recommendation,
      },
      toolName: 'assess_risk',
      executionTime_ms: Date.now() - start + Math.random() * 50,
      summary: `Risk assessment for "${cluster.name}": Score ${Math.round(riskScore * 100)}% (${riskScore > 0.7 ? 'CRITICAL' : riskScore > 0.5 ? 'HIGH' : riskScore > 0.3 ? 'MEDIUM' : 'LOW'}). Recommendation: ${cluster.recommendation.toUpperCase()}.`,
    };
  },
};

// Export all tools
export const MCP_TOOLS: MCPTool[] = [
  queryEventsTool,
  getZoneInfoTool,
  getDronePatrolTool,
  correlateEventsTool,
  checkBadgeTool,
  getWeatherTool,
  assessRiskTool,
];

export const getToolByName = (name: string): MCPTool | undefined =>
  MCP_TOOLS.find(t => t.name === name);

// Agent investigation runner - simulates the AI agent working through a cluster
export async function runAgentInvestigation(clusterId: string): Promise<AgentInvestigation> {
  const cluster = INCIDENT_CLUSTERS.find(c => c.id === clusterId);
  if (!cluster) throw new Error(`Cluster ${clusterId} not found`);

  const investigation: AgentInvestigation = {
    id: `inv-${clusterId}`,
    clusterId,
    thoughts: [],
    conclusion: '',
    confidence: 0,
    recommendation: '',
    startTime: new Date().toISOString(),
    status: 'in_progress',
  };

  const addThought = (type: AgentThought['type'], content: string, extra?: Partial<AgentThought>) => {
    investigation.thoughts.push({
      id: `thought-${investigation.thoughts.length + 1}`,
      timestamp: new Date().toISOString(),
      type,
      content,
      ...extra,
    });
  };

  // Step 1: Reasoning about the cluster
  addThought('reasoning', `Investigating cluster "${cluster.name}" with ${cluster.eventIds.length} events. Starting with event timeline analysis.`);

  // Step 2: Query events
  const eventsResult = await queryEventsTool.execute({});
  const clusterEvents = (eventsResult.data as OvernightEvent[]).filter(e => cluster.eventIds.includes(e.id));
  addThought('tool_call', `Querying all events for this cluster.`, { toolName: 'query_events', toolParams: { eventIds: cluster.eventIds } });
  addThought('tool_result', `Retrieved ${clusterEvents.length} events spanning ${new Set(clusterEvents.map(e => e.zone)).size} zones.`, { toolResult: { ...eventsResult, data: `${clusterEvents.length} events` } as MCPToolResult });

  // Step 3: Check zones
  const zones = Array.from(new Set(clusterEvents.map(e => e.zone)));
  for (const zone of zones) {
    const zoneResult = await getZoneInfoTool.execute({ zoneId: zone });
    addThought('tool_call', `Checking zone details for ${zone}.`, { toolName: 'get_zone_info', toolParams: { zoneId: zone } });
    addThought('tool_result', zoneResult.summary, { toolResult: zoneResult });
  }

  // Step 4: Correlate events
  const corrResult = await correlateEventsTool.execute({ eventIds: cluster.eventIds.join(',') });
  addThought('tool_call', `Correlating ${cluster.eventIds.length} events for temporal-spatial patterns.`, { toolName: 'correlate_events', toolParams: { eventIds: cluster.eventIds.join(',') } });
  addThought('tool_result', corrResult.summary, { toolResult: corrResult });

  // Step 5: Check weather
  const weatherResult = await getWeatherTool.execute({ timestamp: 'current' });
  addThought('tool_call', 'Checking weather conditions to assess environmental factors.', { toolName: 'get_weather', toolParams: { timestamp: 'current' } });
  addThought('tool_result', weatherResult.summary, { toolResult: weatherResult });

  // Step 6: Badge check if relevant
  const badgeEvents = clusterEvents.filter(e => e.type === 'badge_swipe_fail' || e.type === 'badge_swipe_ok');
  for (const be of badgeEvents) {
    const badgeId = (be.rawData as Record<string, unknown>).badgeId as string;
    if (badgeId) {
      const badgeResult = await checkBadgeTool.execute({ badgeId });
      addThought('tool_call', `Looking up badge ${badgeId} from ${be.type} event.`, { toolName: 'check_badge', toolParams: { badgeId } });
      addThought('tool_result', badgeResult.summary, { toolResult: badgeResult });
      break; // Only check unique badges
    }
  }

  // Step 7: Drone patrol check
  if (cluster.relatedDronePatrol) {
    const droneResult = await getDronePatrolTool.execute({ patrolId: cluster.relatedDronePatrol });
    addThought('tool_call', `Checking drone patrol ${cluster.relatedDronePatrol} findings.`, { toolName: 'get_drone_patrol', toolParams: { patrolId: cluster.relatedDronePatrol } });
    addThought('tool_result', droneResult.summary, { toolResult: droneResult });
  }

  // Step 8: Risk assessment
  const riskResult = await assessRiskTool.execute({ clusterId });
  addThought('tool_call', `Running risk assessment for cluster.`, { toolName: 'assess_risk', toolParams: { clusterId } });
  addThought('tool_result', riskResult.summary, { toolResult: riskResult });

  // Step 9: Surface uncertainties
  if (cluster.uncertainties.length > 0) {
    addThought('uncertainty', `Key uncertainties: ${cluster.uncertainties.join(' | ')}`);
  }

  // Step 10: Conclusion
  addThought('conclusion', cluster.reasoning);

  investigation.conclusion = cluster.aiSummary;
  investigation.confidence = cluster.aiConfidence;
  investigation.recommendation = cluster.recommendation;
  investigation.endTime = new Date().toISOString();
  investigation.status = 'completed';

  return investigation;
}
