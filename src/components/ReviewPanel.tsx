'use client';

import React, { useState } from 'react';
import type { IncidentCluster } from '@/data/overnight-events';
import type { AgentInvestigation } from '@/lib/mcp-tools';
import { OVERNIGHT_EVENTS } from '@/data/overnight-events';
import { format } from 'date-fns';
import { AlertTriangle, CheckCircle, XCircle, ArrowLeft, MessageSquare, Shield } from 'lucide-react';

interface ReviewDecision {
  clusterId: string;
  decision: 'approved' | 'escalated' | 'dismissed';
  note: string;
  timestamp: string;
}

interface ReviewPanelProps {
  cluster: IncidentCluster;
  investigation: AgentInvestigation | undefined;
  existingDecision: ReviewDecision | undefined;
  onDecision: (clusterId: string, decision: 'approved' | 'escalated' | 'dismissed', note: string) => void;
  onBack: () => void;
}

export default function ReviewPanel({ cluster, investigation, existingDecision, onDecision, onBack }: ReviewPanelProps) {
  const [selectedDecision, setSelectedDecision] = useState<'approved' | 'escalated' | 'dismissed' | null>(
    existingDecision?.decision || null
  );
  const [note, setNote] = useState(existingDecision?.note || '');
  const [submitted, setSubmitted] = useState(!!existingDecision);

  const clusterEvents = OVERNIGHT_EVENTS.filter(e => cluster.eventIds.includes(e.id));

  const handleSubmit = () => {
    if (!selectedDecision) return;
    onDecision(cluster.id, selectedDecision, note);
    setSubmitted(true);
  };

  const decisionOptions = [
    {
      value: 'approved' as const,
      label: 'Approve AI Assessment',
      icon: <CheckCircle size={16} />,
      description: 'The AI\'s analysis and recommendation are correct. No further action needed beyond what\'s suggested.',
      color: 'text-green-400 border-green-700/50 bg-green-950/20',
      selectedColor: 'text-green-300 border-green-500 bg-green-900/30',
    },
    {
      value: 'escalated' as const,
      label: 'Escalate to Leadership',
      icon: <AlertTriangle size={16} />,
      description: 'This needs attention from Nisha or site security. Include in morning briefing as high-priority item.',
      color: 'text-red-400 border-red-700/50 bg-red-950/20',
      selectedColor: 'text-red-300 border-red-500 bg-red-900/30',
    },
    {
      value: 'dismissed' as const,
      label: 'Dismiss',
      icon: <XCircle size={16} />,
      description: 'This is noise or has been resolved. No action needed. Will appear as dismissed in the briefing.',
      color: 'text-slate-400 border-slate-700/50 bg-slate-900/20',
      selectedColor: 'text-slate-300 border-slate-500 bg-slate-800/30',
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-[#1e3a5f] flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition">
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-blue-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">Human Review</h2>
              <p className="text-[10px] text-slate-500">{cluster.name}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Left: AI Summary */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase mb-3">AI Analysis Summary</h3>

            {/* Severity and recommendation */}
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                cluster.severity === 'critical' ? 'severity-critical' :
                cluster.severity === 'high' ? 'severity-high' :
                cluster.severity === 'medium' ? 'severity-medium' : 'severity-low'
              }`}>
                {cluster.severity.toUpperCase()}
              </span>
              <span className={`text-xs font-medium ${
                cluster.recommendation === 'escalate' ? 'text-red-400' :
                cluster.recommendation === 'investigate' ? 'text-yellow-400' : 'text-green-400'
              }`}>
                AI recommends: {cluster.recommendation.toUpperCase()}
              </span>
            </div>

            {/* Summary */}
            <div className="bg-[#1a2332] rounded-lg p-3 border border-[#1e3a5f] mb-3">
              <p className="text-xs text-slate-300 leading-relaxed">{cluster.aiSummary}</p>
            </div>

            {/* Reasoning */}
            <div className="bg-[#1a2332] rounded-lg p-3 border border-[#1e3a5f] mb-3">
              <h4 className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Reasoning</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">{cluster.reasoning}</p>
            </div>

            {/* Confidence */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-slate-500">AI Confidence</span>
                <span className={`text-[10px] font-medium ${
                  cluster.aiConfidence > 0.8 ? 'text-green-400' :
                  cluster.aiConfidence > 0.6 ? 'text-yellow-400' : 'text-orange-400'
                }`}>{Math.round(cluster.aiConfidence * 100)}%</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    cluster.aiConfidence > 0.8 ? 'bg-green-500' :
                    cluster.aiConfidence > 0.6 ? 'bg-yellow-500' : 'bg-orange-500'
                  }`}
                  style={{ width: `${cluster.aiConfidence * 100}%` }}
                />
              </div>
            </div>

            {/* Uncertainties */}
            {cluster.uncertainties.length > 0 && (
              <div className="bg-yellow-950/10 rounded-lg p-3 border border-yellow-800/20">
                <h4 className="text-[10px] font-semibold text-yellow-400 uppercase mb-1.5 flex items-center gap-1">
                  <AlertTriangle size={10} /> What the AI is unsure about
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

            {/* Events list */}
            <div className="mt-3">
              <h4 className="text-[10px] font-semibold text-slate-400 uppercase mb-2">Events ({clusterEvents.length})</h4>
              <div className="space-y-1">
                {clusterEvents.map(event => (
                  <div key={event.id} className="flex items-center gap-2 text-[10px] bg-[#1a2332] rounded p-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      event.severity === 'critical' ? 'bg-red-500' :
                      event.severity === 'high' ? 'bg-orange-500' :
                      event.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`} />
                    <span className="text-slate-500">{format(new Date(event.timestamp), 'HH:mm')}</span>
                    <span className="text-slate-300 truncate">{event.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Decision */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase mb-3">Your Decision</h3>

            {submitted ? (
              <div className={`p-4 rounded-lg border ${
                selectedDecision === 'escalated' ? 'bg-red-950/20 border-red-800/30' :
                selectedDecision === 'approved' ? 'bg-green-950/20 border-green-800/30' :
                'bg-slate-900/20 border-slate-700/30'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {selectedDecision === 'escalated' ? <AlertTriangle size={16} className="text-red-400" /> :
                   selectedDecision === 'approved' ? <CheckCircle size={16} className="text-green-400" /> :
                   <XCircle size={16} className="text-slate-400" />}
                  <span className="text-sm font-medium text-white">
                    {selectedDecision === 'escalated' ? 'Escalated to Leadership' :
                     selectedDecision === 'approved' ? 'AI Assessment Approved' : 'Dismissed'}
                  </span>
                </div>
                {note && <p className="text-xs text-slate-400 mt-2">&ldquo;{note}&rdquo;</p>}
                <p className="text-[10px] text-slate-600 mt-2">
                  Decision recorded. Will appear in morning briefing.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setSelectedDecision(null); setNote(''); }}
                  className="mt-3 text-[10px] text-blue-400 hover:text-blue-300 transition"
                >
                  Change decision
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2 mb-4">
                  {decisionOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setSelectedDecision(opt.value)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        selectedDecision === opt.value ? opt.selectedColor : opt.color
                      } hover:opacity-90`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {opt.icon}
                        <span className="text-xs font-medium">{opt.label}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 ml-6">{opt.description}</p>
                    </button>
                  ))}
                </div>

                {/* Note */}
                <div className="mb-4">
                  <label className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1 mb-1">
                    <MessageSquare size={10} /> Add Note (Optional)
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="E.g., 'Check if Vikram Rao's contract was properly terminated. Verify with HR.'"
                    className="w-full h-20 bg-[#0d1117] border border-[#1e3a5f] rounded-lg p-2 text-xs text-slate-300 placeholder-slate-600 resize-none focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={!selectedDecision}
                  className={`w-full py-2.5 rounded-lg text-xs font-medium transition ${
                    selectedDecision
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  Submit Decision
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
