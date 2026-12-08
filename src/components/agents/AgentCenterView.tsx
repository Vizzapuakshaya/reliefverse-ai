import React, { useState } from 'react';
import {
  Radar,
  Cpu,
  AlertTriangle,
  Boxes,
  Truck,
  HeartPulse,
  Home,
  Radio,
  Compass,
  ShieldAlert,
  Activity,
  CheckCircle,
  Eye,
  Terminal,
  Zap,
} from 'lucide-react';
import { AIAgent, AgentLog } from '../../types/disaster';
import { WorkflowDiagram } from '../common/WorkflowDiagram';

interface AgentCenterViewProps {
  agents: AIAgent[];
}

export const AgentCenterView: React.FC<AgentCenterViewProps> = ({ agents }) => {
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | null>(null);

  const getAgentIcon = (iconName: string) => {
    switch (iconName) {
      case 'Radar':
        return <Radar className="w-5 h-5 text-cyan-400" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-indigo-400" />;
      case 'AlertTriangle':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'Boxes':
        return <Boxes className="w-5 h-5 text-blue-400" />;
      case 'Truck':
        return <Truck className="w-5 h-5 text-emerald-400" />;
      case 'HeartPulse':
        return <HeartPulse className="w-5 h-5 text-rose-400" />;
      case 'Home':
        return <Home className="w-5 h-5 text-green-400" />;
      case 'Radio':
        return <Radio className="w-5 h-5 text-purple-400" />;
      case 'Compass':
        return <Compass className="w-5 h-5 text-orange-400" />;
      case 'ShieldAlert':
      default:
        return <ShieldAlert className="w-5 h-5 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'PROCESSING':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40 animate-pulse';
      case 'STANDBY':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'IDLE':
      default:
        return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Workflow Diagram Banner */}
      <WorkflowDiagram currentStep="APPROVAL" />

      {/* Overview Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>AI Multi-Agent Ecosystem</span>
            <span className="text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded">
              10 Specialized Autonomous Agents
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Coordinated autonomous agents continuously analyzing sensor streams, ranking incidents, and optimizing logistical distribution.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
          <Zap className="w-4 h-4 text-amber-400" />
          <span>Inter-Agent Protocol: REST/gRPC Telemetry Synced</span>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 flex flex-col justify-between shadow-lg transition-all hover:scale-[1.01] text-xs"
          >
            <div>
              {/* Agent Code & Status */}
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] text-slate-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {agent.code}
                </span>
                <span
                  className={`text-[9px] font-mono px-2 py-0.5 rounded-full border font-bold ${getStatusBadge(
                    agent.status
                  )}`}
                >
                  {agent.status}
                </span>
              </div>

              {/* Icon & Name */}
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-9 h-9 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                  {getAgentIcon(agent.iconName)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-xs leading-tight">
                    {agent.name}
                  </h3>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate max-w-[130px]">
                    {agent.role}
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3 mb-3">
                {agent.description}
              </p>

              {/* Last Action Box */}
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-2.5 mb-3 text-[10px]">
                <div className="text-slate-400 font-semibold mb-1 flex items-center gap-1">
                  <Activity className="w-3 h-3 text-amber-400" />
                  <span>Last Executed Action:</span>
                </div>
                <div className="text-slate-200 line-clamp-2">{agent.lastAction}</div>
              </div>
            </div>

            {/* Bottom: Tasks Completed & View Activity Button */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between mt-auto">
              <div className="text-[10px] text-slate-400 font-mono">
                Tasks: <span className="text-slate-200 font-bold">{agent.tasksCompleted}</span>
              </div>

              <button
                onClick={() => setSelectedAgent(agent)}
                className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold text-[11px] transition-colors"
              >
                <Eye className="w-3 h-3" />
                <span>View Activity</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Agent Activity Drawer / Modal */}
      {selectedAgent && (
        <div className="fixed inset-0 z-[2100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full text-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center">
                  {getAgentIcon(selectedAgent.iconName)}
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase text-slate-400">
                    {selectedAgent.code} · {selectedAgent.role}
                  </div>
                  <h3 className="text-base font-bold text-white">{selectedAgent.name}</h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedAgent(null)}
                className="text-slate-400 hover:text-white text-lg font-mono p-1"
              >
                ✕
              </button>
            </div>

            {/* Directive */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
              <div className="text-slate-400 font-semibold mb-1 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>Autonomous System Directive:</span>
              </div>
              <p className="text-slate-300 font-mono text-[11px] leading-relaxed">
                {selectedAgent.systemDirective}
              </p>
            </div>

            {/* Activity Stream */}
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Recent Telemetry & Execution Log:
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {selectedAgent.recentLogs && selectedAgent.recentLogs.length > 0 ? (
                  selectedAgent.recentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-start gap-2.5 text-xs"
                    >
                      <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">
                        {log.timestamp}
                      </span>
                      <p className="text-slate-200">{log.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-slate-500 text-xs">
                    No recent event logs recorded.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedAgent(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold"
              >
                Close Activity Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
