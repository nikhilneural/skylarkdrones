import { NextRequest, NextResponse } from 'next/server';
import { MCP_TOOLS, runAgentInvestigation } from '@/lib/mcp-tools';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, params } = body;

    if (action === 'list_tools') {
      return NextResponse.json({
        tools: MCP_TOOLS.map(t => ({
          name: t.name,
          description: t.description,
          parameters: t.parameters,
        })),
      });
    }

    if (action === 'call_tool') {
      const { toolName, toolParams } = params;
      const tool = MCP_TOOLS.find(t => t.name === toolName);
      if (!tool) {
        return NextResponse.json({ error: `Tool "${toolName}" not found` }, { status: 404 });
      }
      const result = await tool.execute(toolParams || {});
      return NextResponse.json(result);
    }

    if (action === 'investigate') {
      const { clusterId } = params;
      const investigation = await runAgentInvestigation(clusterId);
      return NextResponse.json(investigation);
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Agent API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    name: '6:10 Assistant Agent',
    version: '1.0.0',
    tools: MCP_TOOLS.map(t => ({ name: t.name, description: t.description })),
    capabilities: ['tool_calling', 'investigation', 'correlation', 'risk_assessment'],
  });
}
