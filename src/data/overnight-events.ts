// Ridgeway Site - Simulated Overnight Data
// All coordinates are relative to a fictional industrial site layout

export interface SiteZone {
  id: string;
  name: string;
  type: 'gate' | 'storage_yard' | 'work_zone' | 'access_point' | 'perimeter' | 'admin' | 'parking';
  coords: [number, number];
  polygon?: [number, number][];
  riskLevel: 'low' | 'medium' | 'high';
  description: string;
}

export interface OvernightEvent {
  id: string;
  timestamp: string;
  type: 'fence_alert' | 'vehicle_detection' | 'badge_swipe_fail' | 'badge_swipe_ok' | 'drone_patrol' | 'motion_detected' | 'door_access' | 'equipment_alert';
  severity: 'low' | 'medium' | 'high' | 'critical';
  zone: string;
  coords: [number, number];
  description: string;
  rawData: Record<string, unknown>;
  resolved: boolean;
  aiAnalysis?: string;
  humanReview?: 'approved' | 'escalated' | 'dismissed' | null;
  humanNote?: string;
  clusterId?: string;
}

export interface DronePatrol {
  id: string;
  droneId: string;
  startTime: string;
  endTime: string;
  route: [number, number][];
  findings: string[];
  status: 'completed' | 'in_progress' | 'scheduled';
  coverageZones: string[];
}

export interface IncidentCluster {
  id: string;
  name: string;
  eventIds: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  aiSummary: string;
  aiConfidence: number;
  recommendation: 'dismiss' | 'monitor' | 'escalate' | 'investigate';
  reasoning: string;
  uncertainties: string[];
  relatedDronePatrol?: string;
}

// Site center: fictional coords for Ridgeway Industrial Site
const CENTER: [number, number] = [28.6139, 77.2090]; // Near Delhi for demo

export const SITE_ZONES: SiteZone[] = [
  {
    id: 'gate-1',
    name: 'Main Gate (Gate 1)',
    type: 'gate',
    coords: [CENTER[0] + 0.004, CENTER[1] - 0.003],
    riskLevel: 'low',
    description: 'Primary entry/exit point. 24/7 guard, CCTV, badge reader.'
  },
  {
    id: 'gate-2',
    name: 'East Gate (Gate 2)',
    type: 'gate',
    coords: [CENTER[0] + 0.001, CENTER[1] + 0.005],
    riskLevel: 'medium',
    description: 'Secondary entry. Used mainly for deliveries during day shift.'
  },
  {
    id: 'gate-3',
    name: 'Service Gate (Gate 3)',
    type: 'gate',
    coords: [CENTER[0] - 0.003, CENTER[1] + 0.003],
    riskLevel: 'high',
    description: 'Rear service gate. Minimal lighting. Near Block C perimeter fence.'
  },
  {
    id: 'block-a',
    name: 'Block A - Admin Building',
    type: 'admin',
    coords: [CENTER[0] + 0.003, CENTER[1]],
    polygon: [
      [CENTER[0] + 0.0025, CENTER[1] - 0.001],
      [CENTER[0] + 0.0035, CENTER[1] - 0.001],
      [CENTER[0] + 0.0035, CENTER[1] + 0.001],
      [CENTER[0] + 0.0025, CENTER[1] + 0.001],
    ],
    riskLevel: 'low',
    description: 'Main administration. Offices, ops room, server room.'
  },
  {
    id: 'block-b',
    name: 'Block B - Processing Plant',
    type: 'work_zone',
    coords: [CENTER[0] + 0.001, CENTER[1] + 0.001],
    polygon: [
      [CENTER[0], CENTER[1]],
      [CENTER[0] + 0.002, CENTER[1]],
      [CENTER[0] + 0.002, CENTER[1] + 0.002],
      [CENTER[0], CENTER[1] + 0.002],
    ],
    riskLevel: 'medium',
    description: 'Active processing plant. Runs 3 shifts. Heavy equipment area.'
  },
  {
    id: 'block-c',
    name: 'Block C - Restricted Storage',
    type: 'storage_yard',
    coords: [CENTER[0] - 0.002, CENTER[1] + 0.002],
    polygon: [
      [CENTER[0] - 0.003, CENTER[1] + 0.001],
      [CENTER[0] - 0.001, CENTER[1] + 0.001],
      [CENTER[0] - 0.001, CENTER[1] + 0.003],
      [CENTER[0] - 0.003, CENTER[1] + 0.003],
    ],
    riskLevel: 'high',
    description: 'Restricted chemical and hazmat storage. Controlled access only. Near rear perimeter.'
  },
  {
    id: 'block-d',
    name: 'Block D - Equipment Yard',
    type: 'storage_yard',
    coords: [CENTER[0], CENTER[1] - 0.003],
    polygon: [
      [CENTER[0] - 0.001, CENTER[1] - 0.004],
      [CENTER[0] + 0.001, CENTER[1] - 0.004],
      [CENTER[0] + 0.001, CENTER[1] - 0.002],
      [CENTER[0] - 0.001, CENTER[1] - 0.002],
    ],
    riskLevel: 'low',
    description: 'General equipment storage. Vehicles, tools, spare parts.'
  },
  {
    id: 'cp-1',
    name: 'Checkpoint Alpha',
    type: 'access_point',
    coords: [CENTER[0] - 0.001, CENTER[1] + 0.001],
    riskLevel: 'high',
    description: 'Controlled access point between Block B and Block C. Badge + PIN required.'
  },
  {
    id: 'parking-1',
    name: 'Staff Parking',
    type: 'parking',
    coords: [CENTER[0] + 0.003, CENTER[1] - 0.003],
    riskLevel: 'low',
    description: 'Employee parking lot near main gate.'
  },
  {
    id: 'perimeter-north',
    name: 'North Perimeter',
    type: 'perimeter',
    coords: [CENTER[0] + 0.005, CENTER[1]],
    riskLevel: 'low',
    description: 'Northern fence line along highway.'
  },
  {
    id: 'perimeter-south',
    name: 'South Perimeter',
    type: 'perimeter',
    coords: [CENTER[0] - 0.004, CENTER[1]],
    riskLevel: 'medium',
    description: 'Southern fence line. Adjacent to vacant land.'
  },
  {
    id: 'perimeter-west',
    name: 'West Perimeter (near Gate 3)',
    type: 'perimeter',
    coords: [CENTER[0] - 0.002, CENTER[1] + 0.004],
    riskLevel: 'high',
    description: 'Western fence near Gate 3 and Block C. Lowest visibility section.'
  }
];

// The overnight events that tell the story
export const OVERNIGHT_EVENTS: OvernightEvent[] = [
  // === CLUSTER 1: Gate 3 / Block C Incident ===
  {
    id: 'evt-001',
    timestamp: '2026-04-15T22:14:00Z',
    type: 'fence_alert',
    severity: 'medium',
    zone: 'perimeter-west',
    coords: [CENTER[0] - 0.0025, CENTER[1] + 0.0038],
    description: 'Vibration sensor triggered on west perimeter fence, Section W-7, near Gate 3.',
    rawData: { sensorId: 'VIB-W7', amplitude: 3.2, duration_ms: 1400, windSpeed_kmh: 12 },
    resolved: false,
  },
  {
    id: 'evt-002',
    timestamp: '2026-04-15T22:47:00Z',
    type: 'fence_alert',
    severity: 'low',
    zone: 'perimeter-west',
    coords: [CENTER[0] - 0.0022, CENTER[1] + 0.0035],
    description: 'Vibration sensor triggered on west perimeter fence, Section W-6. Brief pulse.',
    rawData: { sensorId: 'VIB-W6', amplitude: 1.8, duration_ms: 400, windSpeed_kmh: 15 },
    resolved: false,
  },
  {
    id: 'evt-003',
    timestamp: '2026-04-15T23:22:00Z',
    type: 'vehicle_detection',
    severity: 'high',
    zone: 'block-c',
    coords: [CENTER[0] - 0.0018, CENTER[1] + 0.0022],
    description: 'Unauthorized vehicle detected near Block C restricted storage yard. No scheduled deliveries.',
    rawData: { cameraId: 'CAM-C4', vehicleType: 'pickup_truck', platePartial: '***-7K2', direction: 'southwest', speed_kmh: 8 },
    resolved: false,
  },
  {
    id: 'evt-004',
    timestamp: '2026-04-15T23:31:00Z',
    type: 'badge_swipe_fail',
    severity: 'high',
    zone: 'cp-1',
    coords: [CENTER[0] - 0.001, CENTER[1] + 0.001],
    description: 'Failed badge swipe at Checkpoint Alpha. Badge ID R-4421 (expired contractor badge).',
    rawData: { readerId: 'RDR-CP1', badgeId: 'R-4421', badgeType: 'contractor', status: 'expired', holder: 'Vikram Rao (prev. Maintenance)' },
    resolved: false,
  },
  {
    id: 'evt-005',
    timestamp: '2026-04-15T23:33:00Z',
    type: 'badge_swipe_fail',
    severity: 'high',
    zone: 'cp-1',
    coords: [CENTER[0] - 0.001, CENTER[1] + 0.001],
    description: 'Second failed badge swipe at Checkpoint Alpha. Same badge ID R-4421.',
    rawData: { readerId: 'RDR-CP1', badgeId: 'R-4421', badgeType: 'contractor', status: 'expired', holder: 'Vikram Rao (prev. Maintenance)', attempts: 2 },
    resolved: false,
  },
  {
    id: 'evt-006',
    timestamp: '2026-04-15T23:35:00Z',
    type: 'badge_swipe_fail',
    severity: 'critical',
    zone: 'cp-1',
    coords: [CENTER[0] - 0.001, CENTER[1] + 0.001],
    description: 'Third failed badge swipe at Checkpoint Alpha. Badge R-4421. Auto-lockout triggered.',
    rawData: { readerId: 'RDR-CP1', badgeId: 'R-4421', badgeType: 'contractor', status: 'locked_out', holder: 'Vikram Rao (prev. Maintenance)', attempts: 3, lockoutTriggered: true },
    resolved: false,
  },
  {
    id: 'evt-007',
    timestamp: '2026-04-16T00:10:00Z',
    type: 'motion_detected',
    severity: 'medium',
    zone: 'block-c',
    coords: [CENTER[0] - 0.0015, CENTER[1] + 0.0025],
    description: 'Motion detected inside Block C perimeter. PIR sensor C-3 activated.',
    rawData: { sensorId: 'PIR-C3', duration_s: 12, confidence: 0.72 },
    resolved: false,
  },

  // === CLUSTER 2: Gate 2 delivery / routine ===
  {
    id: 'evt-008',
    timestamp: '2026-04-16T01:05:00Z',
    type: 'vehicle_detection',
    severity: 'low',
    zone: 'gate-2',
    coords: [CENTER[0] + 0.001, CENTER[1] + 0.005],
    description: 'Scheduled maintenance vehicle arrived at East Gate. Badge verified.',
    rawData: { cameraId: 'CAM-G2', vehicleType: 'van', plateId: 'MH-12-AB-1234', scheduled: true, contractor: 'NightServ Maintenance' },
    resolved: true,
  },
  {
    id: 'evt-009',
    timestamp: '2026-04-16T01:12:00Z',
    type: 'badge_swipe_ok',
    severity: 'low',
    zone: 'gate-2',
    coords: [CENTER[0] + 0.001, CENTER[1] + 0.005],
    description: 'Badge swipe OK at East Gate. NightServ crew lead (Badge M-2201).',
    rawData: { readerId: 'RDR-G2', badgeId: 'M-2201', badgeType: 'contractor', status: 'valid', holder: 'Suresh Kumar (NightServ)' },
    resolved: true,
  },
  {
    id: 'evt-010',
    timestamp: '2026-04-16T01:45:00Z',
    type: 'equipment_alert',
    severity: 'low',
    zone: 'block-b',
    coords: [CENTER[0] + 0.0015, CENTER[1] + 0.0015],
    description: 'Cooling unit B-7 temp warning. Briefly exceeded threshold, returned to normal.',
    rawData: { equipmentId: 'CU-B7', tempC: 42.3, thresholdC: 40, duration_min: 3, status: 'recovered' },
    resolved: true,
  },

  // === CLUSTER 3: South perimeter / environmental ===
  {
    id: 'evt-011',
    timestamp: '2026-04-16T02:30:00Z',
    type: 'fence_alert',
    severity: 'low',
    zone: 'perimeter-south',
    coords: [CENTER[0] - 0.004, CENTER[1] - 0.001],
    description: 'Fence vibration on south perimeter, Section S-12. Wind gust correlation likely.',
    rawData: { sensorId: 'VIB-S12', amplitude: 2.1, duration_ms: 800, windSpeed_kmh: 28 },
    resolved: false,
  },
  {
    id: 'evt-012',
    timestamp: '2026-04-16T02:32:00Z',
    type: 'fence_alert',
    severity: 'low',
    zone: 'perimeter-south',
    coords: [CENTER[0] - 0.0038, CENTER[1] + 0.001],
    description: 'Fence vibration on south perimeter, Section S-14. Same wind event.',
    rawData: { sensorId: 'VIB-S14', amplitude: 1.9, duration_ms: 600, windSpeed_kmh: 27 },
    resolved: false,
  },

  // === Additional night events ===
  {
    id: 'evt-013',
    timestamp: '2026-04-16T03:15:00Z',
    type: 'door_access',
    severity: 'low',
    zone: 'block-a',
    coords: [CENTER[0] + 0.003, CENTER[1]],
    description: 'Server room door opened. Night IT staff (Badge A-1102).',
    rawData: { readerId: 'RDR-SRV', badgeId: 'A-1102', holder: 'Priya Singh (IT)', doorId: 'DOOR-SRV-1', accessLevel: 'authorized' },
    resolved: true,
  },
  {
    id: 'evt-014',
    timestamp: '2026-04-16T03:50:00Z',
    type: 'motion_detected',
    severity: 'low',
    zone: 'parking-1',
    coords: [CENTER[0] + 0.003, CENTER[1] - 0.003],
    description: 'Motion in staff parking. Likely shift change early arrival.',
    rawData: { sensorId: 'PIR-P1', duration_s: 45, confidence: 0.55 },
    resolved: true,
  },
  {
    id: 'evt-015',
    timestamp: '2026-04-16T04:20:00Z',
    type: 'vehicle_detection',
    severity: 'medium',
    zone: 'block-d',
    coords: [CENTER[0], CENTER[1] - 0.003],
    description: 'Vehicle movement in equipment yard. Unscheduled. Appears to be site forklift.',
    rawData: { cameraId: 'CAM-D2', vehicleType: 'forklift', internal: true, operator: 'unknown', scheduled: false },
    resolved: false,
  },
];

// Drone patrols
export const DRONE_PATROLS: DronePatrol[] = [
  {
    id: 'patrol-001',
    droneId: 'SKYLARK-D1',
    startTime: '2026-04-15T23:00:00Z',
    endTime: '2026-04-15T23:45:00Z',
    route: [
      [CENTER[0] + 0.003, CENTER[1]], // Start at admin
      [CENTER[0] + 0.004, CENTER[1] - 0.003], // Main gate
      [CENTER[0] + 0.005, CENTER[1]], // North perimeter
      [CENTER[0] + 0.001, CENTER[1] + 0.005], // East gate
      [CENTER[0], CENTER[1] + 0.002], // Toward Block B/C
      [CENTER[0] - 0.002, CENTER[1] + 0.002], // Block C
      [CENTER[0] - 0.003, CENTER[1] + 0.003], // Gate 3 area ← KEY
      [CENTER[0] - 0.004, CENTER[1]], // South perimeter
      [CENTER[0], CENTER[1] - 0.003], // Equipment yard
      [CENTER[0] + 0.003, CENTER[1]], // Return admin
    ],
    findings: [
      'All clear at Main Gate and North Perimeter.',
      'East Gate: NightServ vehicle confirmed parked in designated area.',
      'Block C: Thermal anomaly detected near storage unit C-12. Possible vehicle heat signature dissipating.',
      'Gate 3 area: Fence section W-7 shows minor deformation. Could be weather or impact.',
      'South perimeter: No anomalies despite sensor alerts. Correlates with high wind.',
    ],
    status: 'completed',
    coverageZones: ['gate-1', 'gate-2', 'gate-3', 'block-c', 'perimeter-north', 'perimeter-south', 'block-d'],
  },
  {
    id: 'patrol-002',
    droneId: 'SKYLARK-D2',
    startTime: '2026-04-16T02:00:00Z',
    endTime: '2026-04-16T02:35:00Z',
    route: [
      [CENTER[0] + 0.003, CENTER[1]], // Start admin
      [CENTER[0] - 0.001, CENTER[1] + 0.001], // Checkpoint Alpha
      [CENTER[0] - 0.002, CENTER[1] + 0.002], // Block C
      [CENTER[0] - 0.003, CENTER[1] + 0.003], // Gate 3
      [CENTER[0] - 0.0025, CENTER[1] + 0.0038], // West perimeter
      [CENTER[0] + 0.003, CENTER[1]], // Return
    ],
    findings: [
      'Checkpoint Alpha: Area clear. No personnel in vicinity.',
      'Block C: Storage yard appears undisturbed. No visible signs of entry. Gate locked.',
      'Gate 3: Service gate secured. No unauthorized vehicles. Fence section W-7 re-inspected: minor bend at top, no breach.',
      'West perimeter: All clear. Fence integrity intact.',
    ],
    status: 'completed',
    coverageZones: ['cp-1', 'block-c', 'gate-3', 'perimeter-west'],
  },
  {
    id: 'patrol-003',
    droneId: 'SKYLARK-D1',
    startTime: '2026-04-16T05:00:00Z',
    endTime: '2026-04-16T05:30:00Z',
    route: [
      [CENTER[0] + 0.003, CENTER[1]],
      [CENTER[0], CENTER[1] - 0.003], // Equipment yard
      [CENTER[0] + 0.003, CENTER[1] - 0.003], // Parking
      [CENTER[0] + 0.003, CENTER[1]],
    ],
    findings: [
      'Equipment yard: Forklift FK-03 found parked outside designated area. Key in ignition.',
      'Staff parking: Early shift arrivals. 4 vehicles in lot.',
    ],
    status: 'completed',
    coverageZones: ['block-d', 'parking-1'],
  }
];

// AI-generated incident clusters
export const INCIDENT_CLUSTERS: IncidentCluster[] = [
  {
    id: 'cluster-1',
    name: 'Block C / Gate 3 Perimeter Activity',
    eventIds: ['evt-001', 'evt-002', 'evt-003', 'evt-004', 'evt-005', 'evt-006', 'evt-007'],
    severity: 'high',
    aiSummary: 'A sequence of correlated events near Block C and Gate 3 between 22:14 and 00:10. Fence vibrations on the west perimeter were followed by an unauthorized vehicle near restricted storage, three failed badge attempts with an expired contractor badge (Vikram Rao, previously Maintenance), and subsequent motion inside Block C. The drone patrol confirmed a thermal anomaly and minor fence deformation but no active breach.',
    aiConfidence: 0.78,
    recommendation: 'escalate',
    reasoning: 'The temporal and spatial correlation between fence alerts, unauthorized vehicle, repeated badge failures with an expired contractor credential, and motion detection creates a pattern that warrants investigation. While no active breach was confirmed by the drone, the combination of signals is unusual. The expired badge belongs to a former maintenance contractor who would have knowledge of the facility layout. The thermal anomaly near C-12 could indicate a recently departed vehicle.',
    uncertainties: [
      'Fence vibration could be environmental (wind was 12-15 km/h, below typical false-alarm threshold of 20 km/h)',
      'Vehicle identification is partial (***-7K2). Cannot confirm if linked to badge holder.',
      'Motion detection confidence was only 72%. PIR sensors in this zone have a 15% false positive rate.',
      'Drone found no active breach, but patrol occurred 35 minutes after last event.',
      'No direct evidence that the badge holder and vehicle operator are the same person.'
    ],
    relatedDronePatrol: 'patrol-001',
  },
  {
    id: 'cluster-2',
    name: 'South Perimeter Fence Alerts',
    eventIds: ['evt-011', 'evt-012'],
    severity: 'low',
    aiSummary: 'Two fence vibration alerts on the south perimeter within 2 minutes during a period of high wind (27-28 km/h). Pattern is consistent with environmental false alarms. No corroborating signals.',
    aiConfidence: 0.92,
    recommendation: 'dismiss',
    reasoning: 'Wind speed exceeded the 20 km/h threshold commonly associated with vibration sensor false positives. Both alerts were brief, low amplitude, and occurred simultaneously across adjacent sections. No motion, vehicle, or badge events in the area. Drone patrol found no anomalies on the south perimeter.',
    uncertainties: [
      'Cannot rule out that wind could mask a real intrusion attempt, but probability is very low given the pattern.',
    ],
    relatedDronePatrol: 'patrol-001',
  },
  {
    id: 'cluster-3',
    name: 'Scheduled Night Maintenance (Gate 2)',
    eventIds: ['evt-008', 'evt-009', 'evt-010'],
    severity: 'low',
    aiSummary: 'NightServ maintenance crew arrived on schedule at East Gate. Badge verified. Cooling unit B-7 briefly exceeded temperature threshold during their maintenance window but recovered. All activity matches expected patterns.',
    aiConfidence: 0.96,
    recommendation: 'dismiss',
    reasoning: 'All events are consistent with the scheduled maintenance window. Vehicle and badge match the NightServ contract. Equipment alert was minor and self-resolved. No anomalous patterns.',
    uncertainties: [],
    relatedDronePatrol: undefined,
  },
  {
    id: 'cluster-4',
    name: 'Equipment Yard Unscheduled Movement',
    eventIds: ['evt-015'],
    severity: 'medium',
    aiSummary: 'Unscheduled forklift movement in Equipment Yard (Block D) at 04:20. No operator identified. Drone later found the forklift parked outside its designated area with key in ignition.',
    aiConfidence: 0.65,
    recommendation: 'investigate',
    reasoning: 'Unscheduled equipment movement without an identified operator is a safety and inventory concern. While likely a night-shift worker moving equipment informally, the lack of operator identification means it cannot be dismissed without follow-up. The forklift was left improperly secured.',
    uncertainties: [
      'Could be a night-shift worker who forgot to log the movement.',
      'Camera CAM-D2 did not capture the operator clearly. Possible angle issue.',
      'No badge event associated with Block D access during this time.',
    ],
    relatedDronePatrol: 'patrol-003',
  },
  {
    id: 'cluster-5',
    name: 'Routine Night Activity',
    eventIds: ['evt-013', 'evt-014'],
    severity: 'low',
    aiSummary: 'Authorized IT staff accessed server room at 03:15. Early shift arrival detected in parking at 03:50. Both are routine.',
    aiConfidence: 0.98,
    recommendation: 'dismiss',
    reasoning: 'Server room access was authorized (Badge A-1102, Priya Singh, IT staff). Parking motion aligns with early shift patterns. No anomalies.',
    uncertainties: [],
    relatedDronePatrol: undefined,
  }
];

// Weather data for the night
export const WEATHER_DATA = {
  timestamp: '2026-04-15T22:00:00Z',
  conditions: 'Partly cloudy, intermittent gusts',
  temp_c: 24,
  humidity: 68,
  windSpeed_kmh: 12,
  windGust_kmh: 28,
  visibility_km: 8,
  moonPhase: 'waning_crescent',
  sunrise: '05:48',
};

export const SITE_CENTER = CENTER;
