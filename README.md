# 6:10 Assistant | Ridgeway Site Overnight Intelligence Platform

An AI-first product for making sense of a messy night at an industrial facility. Built for the person who walks into the ops room at 6:10 AM and needs to know: *What happened, what matters, and what needs attention?*

## The Product

**6:10 Assistant** is an overnight intelligence platform for Ridgeway Site, a large industrial facility with perimeter gates, storage yards, active work zones, and drone patrols. It helps Maya, the operations lead, move from raw overnight signals to a trusted morning decision before Nisha's 8:00 AM review.

## Architecture

### Tech Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Map**: Leaflet + React-Leaflet (dark-themed industrial site map)
- **AI Agent**: Custom MCP-style tool-calling agent with 7 investigation tools
- **State**: React state management with real-time investigation streaming
- **Data**: Rich simulated overnight event dataset with realistic correlations

### Core Components

```
src/
  app/
    page.tsx              # Main application (overview, investigate, drone, review, briefing modes)
    layout.tsx            # Root layout with dark theme
    globals.css           # Dark ops-room themed styles
    api/
      agent/route.ts      # MCP-style agent API (tool listing, calling, investigation)
      events/route.ts     # Events API
      drone/route.ts      # Drone patrols API
      briefing/route.ts   # Morning briefing generator API
  components/
    Header.tsx            # Top bar with nav, weather, stats, time
    SiteMap.tsx           # Interactive Leaflet map with zones, events, drone routes
    EventTimeline.tsx     # Chronological event timeline with severity indicators
    ClusterPanel.tsx      # AI-identified incident clusters sidebar
    AgentPanel.tsx        # Agent investigation view with thought stream & tool calls
    DronePanel.tsx        # Drone patrol viewer + follow-up mission simulation
    ReviewPanel.tsx       # Human review layer (approve/escalate/dismiss)
    BriefingPanel.tsx     # Morning briefing generator for leadership
  lib/
    mcp-tools.ts          # MCP-style tool registry & agent investigation engine
  data/
    overnight-events.ts   # Simulated overnight data (events, zones, patrols, clusters)
```

## Key Features

### 1. AI-First Investigation Workflow
The system doesn't wait for Maya to manually stitch things together. It:
- Automatically identifies incident clusters from raw events
- Runs investigations using an agent that calls tools in sequence
- Surfaces its reasoning, tool usage, and confidence transparently
- Highlights what it's unsure about

### 2. MCP-Style Tool Interface (7 Tools)
The agent has access to a real tool registry with typed parameters:

| Tool | Description |
|------|-------------|
| `query_events` | Query events by type, severity, zone, time range |
| `get_zone_info` | Zone details, risk level, access requirements |
| `get_drone_patrol` | Drone patrol routes, findings, coverage |
| `correlate_events` | Temporal-spatial correlation analysis |
| `check_badge` | Badge holder info, access history, authorization |
| `get_weather` | Weather conditions for environmental correlation |
| `assess_risk` | Multi-factor risk scoring for incident clusters |

Each tool call is visible in the investigation stream with parameters, results, and execution time.

### 3. Interactive Site Map
- Dark-themed Leaflet map of the full Ridgeway Site
- Color-coded zones with risk levels (low/medium/high)
- Event markers with severity pulsing and type icons
- Drone patrol route visualization
- Click-to-inspect events with popup details
- Cluster filtering to focus on related events

### 4. Drone Patrol Simulation
- View all completed overnight patrols with routes and findings
- Launch follow-up drone missions to specific zones
- Real-time mission progress with waypoint-by-waypoint updates
- Findings from thermal imaging, visual sweep, perimeter checks

### 5. Human Review Layer
- Side-by-side view: AI analysis vs. human decision
- Three decision options: Approve, Escalate, Dismiss
- Full visibility into AI reasoning and uncertainties
- Optional notes for each decision
- Ability to change decisions

### 6. Morning Briefing Generator
- Executive summary with key statistics
- Escalated items highlighted for leadership
- Recommended follow-up actions
- Drone operations summary
- Print-ready format for Nisha's 8:00 AM meeting

## The Story (Overnight Data)

The simulated night includes:

- **Block C / Gate 3 Cluster (HIGH)**: Fence vibrations, unauthorized vehicle, 3 failed badge swipes with an expired contractor badge, motion detection. Drone found thermal anomaly and minor fence deformation.
- **South Perimeter Alerts (LOW)**: Wind-correlated false alarms.
- **Scheduled Maintenance (LOW)**: NightServ crew at East Gate, routine.
- **Equipment Yard Movement (MEDIUM)**: Unscheduled forklift, no operator identified.
- **Routine Activity (LOW)**: IT server room access, early shift arrivals.

## Design Decisions & Tradeoffs

### AI is Useful, Not Decorative
The AI agent does real investigative work: querying databases, correlating events, checking badges, assessing weather factors. Every tool call is visible and auditable.

### Uncertainty is Surfaced Honestly
Each investigation explicitly lists what the AI is unsure about. Confidence scores reflect genuine analytical limitations (e.g., 78% for the Block C cluster, not a manufactured 99%).

### Humans Stay in Control
Maya can inspect every step of the AI's reasoning, challenge its conclusions, and override its recommendations. The system assists judgment; it doesn't replace it.

### Tool Use is Transparent
The MCP tool registry is browsable. Every tool call shows parameters, results, and timing. Maya can see *how* the AI reached its conclusions, not just *what* it concluded.

## Running Locally

```bash
npm install
npm run build
npm start
```

Visit http://localhost:3000

## Workflow

1. **Overview**: See the full overnight picture - stats, clusters needing attention
2. **Investigate**: Click a cluster to watch the AI agent investigate with tool calls
3. **Drone Ops**: Review patrol findings, launch follow-up missions
4. **Review**: Make human decisions on each cluster (approve/escalate/dismiss)
5. **Briefing**: Generate the morning briefing once all clusters are reviewed
