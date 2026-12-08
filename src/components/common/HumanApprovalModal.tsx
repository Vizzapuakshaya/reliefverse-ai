import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Sliders,
  AlertTriangle,
  UserCheck,
  Percent,
} from 'lucide-react';
import { AIRecommendationDecision } from '../../types/disaster';

interface HumanApprovalModalProps {
  decision: AIRecommendationDecision | null;
  onClose: () => void;
  onApprove: (decisionId: string, notes?: string) => void;
  onModify: (decisionId: string, modifiedPayload: any, notes: string) => void;
  onReject: (decisionId: string, reason: string) => void;
}

export const HumanApprovalModal: React.FC<HumanApprovalModalProps> = ({
  decision,
  onClose,
  onApprove,
  onModify,
  onReject,
}) => {
  if (!decision) return null;

  const [mode, setMode] = useState<'view' | 'modify' | 'reject'>('view');
  const [commanderNotes, setCommanderNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [modifiedBoats, setModifiedBoats] = useState(
    decision.payload?.resources?.boats ?? 3
  );
  const [modifiedAmbulances, setModifiedAmbulances] = useState(
    decision.payload?.resources?.ambulances ?? 2
  );
  const [modifiedFoodKits, setModifiedFoodKits] = useState(
    decision.payload?.resources?.foodKits ?? 500
  );

  const handleApprove = () => {
    onApprove(decision.id, commanderNotes || 'Authorized without modification');
    onClose();
  };

  const handleModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedPayload = {
      ...decision.payload,
      resources: {
        ...decision.payload?.resources,
        boats: modifiedBoats,
        ambulances: modifiedAmbulances,
        foodKits: modifiedFoodKits,
      },
    };
    onModify(
      decision.id,
      updatedPayload,
      commanderNotes || 'Adjusted resource counts based on depot reserve limits'
    );
    onClose();
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReject(decision.id, rejectReason || 'Declined by Incident Commander');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Urgent Header Banner */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-950/30 flex items-center justify-center text-amber-200">
              <ShieldAlert className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <div className="text-[11px] font-mono tracking-wider uppercase text-amber-200 font-bold">
                Human-in-the-Loop Operational Gate
              </div>
              <h3 className="text-base font-bold text-white">
                Incident Commander Authorization Required
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-amber-200 hover:text-white text-lg font-mono px-2 py-1 rounded hover:bg-amber-800/40"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Decision Title */}
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Proposal ID: {decision.id} · Type: {decision.type}
            </span>
            <h4 className="text-lg font-bold text-slate-100 mt-1">
              {decision.title}
            </h4>
          </div>

          {/* AI Recommendation Box */}
          <div className="bg-blue-950/30 border border-blue-800/60 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-blue-900/60 pb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-300">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                AI Agent Recommendation Summary
              </div>
              <div className="flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <Percent className="w-3 h-3" />
                Confidence: {decision.confidence}%
              </div>
            </div>

            <p className="text-sm text-slate-200 font-medium">
              {decision.summary}
            </p>

            <div className="space-y-1.5 pt-1 text-xs">
              <div className="text-slate-400">
                <strong className="text-slate-300">Triage Rationale: </strong>
                {decision.reason}
              </div>
            </div>
          </div>

          {/* Potential Risk Warning Box */}
          <div className="bg-rose-950/30 border border-rose-900/50 rounded-xl p-3.5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-bold text-rose-300 mb-0.5">
                Potential Operational & Resource Risk
              </div>
              <p className="text-rose-200/90 leading-relaxed">
                {decision.potentialRisk}
              </p>
            </div>
          </div>

          {/* Mode Switching: View vs Modify vs Reject */}
          {mode === 'view' && (
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Incident Commander Directives / Operational Notes:
                </label>
                <input
                  type="text"
                  value={commanderNotes}
                  onChange={(e) => setCommanderNotes(e.target.value)}
                  placeholder="Optional log entry (e.g. Authorized priority dispatch with escort)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Execution
                </button>

                <button
                  type="button"
                  onClick={() => setMode('modify')}
                  className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30"
                >
                  <Sliders className="w-4 h-4" />
                  Modify Parameters
                </button>

                <button
                  type="button"
                  onClick={() => setMode('reject')}
                  className="py-2.5 px-4 bg-rose-600/80 hover:bg-rose-600 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Reject Directive
                </button>
              </div>
            </div>
          )}

          {mode === 'modify' && (
            <form onSubmit={handleModifySubmit} className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" /> Adjust Recommended Allocation
                </span>
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="text-slate-400 hover:text-slate-200 text-xs"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Inflatable Boats</label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={modifiedBoats}
                    onChange={(e) => setModifiedBoats(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Ambulances</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={modifiedAmbulances}
                    onChange={(e) => setModifiedAmbulances(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Food Kits</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={modifiedFoodKits}
                    onChange={(e) => setModifiedFoodKits(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 text-xs">Reason for Modification:</label>
                <input
                  type="text"
                  required
                  value={commanderNotes}
                  onChange={(e) => setCommanderNotes(e.target.value)}
                  placeholder="e.g. Reduced boat count by 2 to maintain reserve buffer for cyclone"
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-xs text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 font-bold text-white rounded text-xs"
                >
                  Confirm & Dispatch Modified Plan
                </button>
              </div>
            </form>
          )}

          {mode === 'reject' && (
            <form onSubmit={handleRejectSubmit} className="space-y-3 bg-slate-950 p-4 rounded-xl border border-rose-900/60">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" /> Reject AI Recommendation
                </span>
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="text-slate-400 hover:text-slate-200 text-xs"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 text-xs font-semibold">
                  Commander Rationale for Rejection (Audit Log):
                </label>
                <textarea
                  required
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Provide operational reason (e.g. Heavy units cannot traverse washed out bridge; hold for helicopter airlift)"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-xs text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 font-bold text-white rounded text-xs"
                >
                  Confirm Rejection & Record Audit
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
