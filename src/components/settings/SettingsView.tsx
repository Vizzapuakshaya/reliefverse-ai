import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  RotateCcw,
  CheckCircle2,
  Cpu,
  Shield,
  Server,
  Zap,
  BookOpen,
  Award,
} from 'lucide-react';

interface SettingsViewProps {
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onResetDemoData,
}) => {
  const [resetMessage, setResetMessage] = useState(false);

  const handleReset = () => {
    onResetDemoData();
    setResetMessage(true);
    setTimeout(() => setResetMessage(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span>Command Center Settings & Architecture</span>
          <span className="text-xs font-mono bg-blue-500/10 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded">
            RELIEFVERSE v2.4
          </span>
        </h2>
        <p className="text-xs text-slate-400">
          Operational configurations, system diagnostic health, and multi-agent architecture specifications.
        </p>
      </div>

      {/* Demo Scenario Controller */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg text-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>Demo Scenario Simulation State</span>
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Re-seed all mock incidents, rescue squad locations, and local storage caches.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-xs transition-colors shadow-md shadow-rose-900/30"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Scenario</span>
          </button>
        </div>

        {resetMessage && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Telemetry and scenario reset successfully to baseline state.</span>
          </div>
        )}
      </div>

      {/* System Diagnostic Health */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg text-xs space-y-3">
        <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400" />
          <span>Core Infrastructure Telemetry</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400">Gemini LLM Engine</span>
            <div className="font-bold text-emerald-400 text-xs mt-1">gemini-3.8-flash</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Latency: 1.1s avg</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400">Multi-Agent Protocol</span>
            <div className="font-bold text-cyan-400 text-xs mt-1">10/10 Active</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Autonomous Loop</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400">Map Rendering Engine</span>
            <div className="font-bold text-indigo-400 text-xs mt-1">Leaflet / CartoDB</div>
            <div className="text-[9px] text-slate-400 mt-0.5">OpenStreetMap Tiles</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400">Safety Guard</span>
            <div className="font-bold text-amber-400 text-xs mt-1">Human-in-the-Loop</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Commander Gate Enforced</div>
          </div>
        </div>
      </div>

      {/* College Project / Presentation Overview Dossier */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg text-xs space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-amber-400 font-bold text-sm">
          <Award className="w-5 h-5" />
          <span>Project Presentation Dossier (ReliefVerse AI Architecture)</span>
        </div>

        <div className="space-y-3 text-slate-300 leading-relaxed">
          <p>
            <strong>Problem Statement:</strong> Disaster responses are frequently plagued by fragmented communication, slow triage assessment, misallocated supplies, and operational paralysis. ReliefVerse AI unifies all operational dimensions into an autonomous multi-agent ecosystem.
          </p>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2 font-mono text-[11px]">
            <div className="text-amber-300 font-bold">Autonomous Agent Workflow Loop:</div>
            <div>1. <strong>DETECT</strong> → Detection Agent filters drone, IoT, and civilian telemetry feeds.</div>
            <div>2. <strong>ANALYZE</strong> → Situation Analysis Agent evaluates casualty and structural hazard matrices.</div>
            <div>3. <strong>PRIORITIZE</strong> → Prioritization Agent assigns triage scores (Critical, High, Medium, Low).</div>
            <div>4. <strong>COORDINATE & ALLOCATE</strong> → Resource Allocation & Rescue Coordination Agents calculate ETA and asset distribution.</div>
            <div>5. <strong>HUMAN-IN-THE-LOOP SAFETY GATE</strong> → Incident Commander authorizes or adjusts recommendations before field dispatch.</div>
            <div>6. <strong>RESPOND & MONITOR</strong> → Real-time feedback loop recalculates resource requirements continuously.</div>
          </div>

          <p className="text-[11px] text-slate-400">
            Designed and engineered as a modern, mission-critical command center web application compliant with emergency response standards.
          </p>
        </div>
      </div>
    </div>
  );
};
