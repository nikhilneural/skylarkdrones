'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { IncidentCluster } from '@/data/overnight-events';
import type { AgentInvestigation, AgentThought } from '@/lib/mcp-tools';
import { MCP_TOOLS } from '@/lib/mcp-tools';
import { Bot, Wrench, AlertTriangle, CheckCircle, Brain, HelpCircle, ChevronRight } from 'lucide-react';

interface AgentPanelProps {
  cluster: IncidentCluster;
  investigation: AgentInvestigation | undefined;
  isRunning: boolean;
  onReview: () => void;
  onDroneMission: (zoneId: string, reason: string) => void;
}

export default function AgentPanel({ cluster, investigation, isRunning, onReview, onDroneMission }: AgentPanelProps) {
  const [visibleThoughts, setVisibleThoughts] = useState<number>(0);
  const [showToolRegistry, setShowToolRegistry] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Animate thought appearance
  useEffect(() => {
    if (!investigation) {
      setVisibleThoughts(0);
      return;
    }
    const total = investigation.thoughts.length;
    if (visibleThoughts >= total) return;

    const timer = setTimeout(() => {
      setVisibleThoughts(prev => prev + 1);
    }, 300);
    return () => clearTimeout(timer);
  }, [investigation, visibleThoughts]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [visibleThoughts]);

  const thoughtIcon = (type: AgentThought['type']) => {
    switch (type) {
      case 'reasoning': return <Brain size={14} className="text-blue-400" />;
      case 'tool_call': return <Wrench size={14} className="text-violet-400" />;
      case 'tool_result': return <CheckCircle size={14} className="text-green-400" />;
      case 'conclusion': return <ChevronRight size={14} className="text-white" />;
      case 'uncertainty': return <HelpCircle size={14} className="text-yellow-400" />;
    }
  };

  const thoughtBg = (type: AgentThought['type']) => {
    switch (type) {
      case 'reasoning': return 'bg-blue-950/30 border-blue-800/30';
      case 'tool_call': return 'bg-violet-950/30 border-violet-800/30';
      case 'tool_result': return 'bg-green-950/20 border-green-800/20';
      case 'conclusion': return 'bg-slate-800/40 border-slate-700/40';
      case 'uncertainty': return 'bg-yellow-950/20 border-yellow-800/20';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#1e3a5f] flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center">
            <Bot size={16} className="text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Agent Investigation</h2>
            <p className="text-[10px] text-slate-500">{cluster.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowToolRegistry(!showToolRegistry)}
            className="text-xs px-3 py-1.5 bg-[#1a2332] text-slate-400 rounded-lg hover:text-white transition border border-[#1e3a5f]"
          >
            <Wrench size={12} className="inline mr-1" />
            MCP Tools ({MCP_TOOLS.length})
          </button>
          {investigation && (
            <button
              onClick={onReview}
              className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Review & Decide
            </button>
          )}
        </div>
      </div>

      {/* Tool Registry Panel */}
      {showToolRegistry && (
        <div className="p-4 bg-[#0d1117] border-b border-[#1e3a5f] flex-shrink-0">
          <h3 className="text-xs font-semibold text-slate-400 uppercase mb-2">MCP Tool Registry</h3>
          <div className="grid grid-cols-2 gap-2">
            {MCP_TOOLS.map(tool => (
              <div key={tool.name} className="bg-[#1a2332] rounded p-2 border border-[#1e3a5f]">
                <div className="flex items-center gap-1.5">
                  <Wrench size={10} className="text-violet-400" />
                  <span className="text-[11px] font-mono text-violet-300">{tool.name}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">{tool.description}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {Object.keys(tool.parameters.properties).map(p => (
                    <span key={p} className="text-[9px] px-1 py-0.5 bg-slate-800 text-slate-500 rounded font-mono">{p}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Thoughts stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2">
        {isRunning && !investigation && (
          <div className="flex items-center gap-3 p-4">
            <div className="flex gap-1">
              <span className="thinking-dot w-2 h-2 rounded-full bg-blue-400" />
              <span className="thinking-dot w-2 h-2 rounded-full bg-blue-400" />
              <span className="thinking-dot w-2 h-2 rounded-full bg-blue-400" />
            </div>
            <span className="text-sm text-slate-400">Agent is investigating...</span>
          </div>
        )}

        {investigation?.thoughts.slice(0, visibleThoughts).map((thought) => (
          <div
            key={thought.id}
            className={`p-3 rounded-lg border ${thoughtBg(thought.type)} animate-fadeIn`}
          >
            <div className="flex items-start gap-2">
              <div className="mt-0.5 flex-shrink-0">{thoughtIcon(thought.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-semibold uppercase text-slate-500">
                    {thought.type.replace('_', ' ')}
                  </span>
                  {thought.toolName && (
                    <span className="text-[10px] font-mono text-violet-400 bg-violet-900/20 px-1.5 py-0.5 rounded">
                      {thought.toolName}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{thought.content}</p>
                {thought.toolResult && (
                  <div className="mt-1.5 text-[10px] text-slate-500 bg-black/20 rounded px-2 py-1 font-mono">
                    {thought.toolResult.summary}
                    <span className="text-slate-700 ml-2">({Math.round(thought.toolResult.executionTime_ms)}ms)</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Final conclusion */}
        {investigation && visibleThoughts >= investigation.thoughts.length && (
          <div className="mt-4 p-4 rounded-lg bg-[#1a2332] border border-[#1e3a5f]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Investigation Complete</h3>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  investigation.recommendation === 'escalate' ? 'severity-critical' :
                  investigation.recommendation === 'investigate' ? 'severity-medium' :
                  'severity-low'
                }`}>
                  {investigation.recommendation.toUpperCase()}
                </span>
                <span className="text-xs text-slate-500">
                  {Math.round(investigation.confidence * 100)}% confidence
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">{investigation.conclusion}</p>

            {/* Confidence bar */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-slate-500">AI Confidence</span>
                <span className="text-[10px] text-slate-400">{Math.round(investigation.confidence * 100)}%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    investigation.confidence > 0.8 ? 'bg-green-500' :
                    investigation.confidence > 0.6 ? 'bg-yellow-500' : 'bg-orange-500'
                  }`}
                  style={{ width: `${investigation.confidence * 100}%` }}
                />
              </div>
            </div>

            {/* Uncertainties */}
            {cluster.uncertainties.length > 0 && (
              <div className="mb-3">
                <h4 className="text-[10px] font-semibold text-yellow-400 uppercase mb-1 flex items-center gap-1">
                  <AlertTriangle size={10} /> Key Uncertainties
                </h4>
                <ul className="space-y-1">
                  {cluster.uncertainties.map((u, i) => (
                    <li key={i} className="text-[10px] text-slate-400 flex items-start gap-1.5">
                      <span className="text-yellow-600 mt-0.5">&bull;</span>
                      {u}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={onReview}
                className="flex-1 text-xs px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                Review & Decide
              </button>
              {(cluster.recommendation === 'escalate' || cluster.recommendation === 'investigate') && (
                <button
                  onClick={() => {
                    const zones = cluster.eventIds.length > 0 ? 'block-c' : 'block-d';
                    onDroneMission(zones, `Follow-up on: ${cluster.name}`);
                  }}
                  className="text-xs px-3 py-2 bg-[#1e3a5f] text-blue-400 rounded-lg hover:bg-[#2d4a6f] transition"
                >
                  Request Drone
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
