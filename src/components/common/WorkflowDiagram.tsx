import React from 'react';
import {
  Radar,
  Cpu,
  AlertTriangle,
  Boxes,
  Truck,
  UserCheck,
  CheckCircle,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { WorkflowStep } from '../../types/disaster';

interface WorkflowDiagramProps {
  currentStep?: WorkflowStep;
  onSelectStep?: (step: WorkflowStep) => void;
}

export const WorkflowDiagram: React.FC<WorkflowDiagramProps> = ({
  currentStep = 'APPROVAL',
  onSelectStep,
}) => {
  const steps: {
    id: WorkflowStep;
    label: string;
    sublabel: string;
    agent: string;
    icon: React.ReactNode;
    isHumanGate?: boolean;
  }[] = [
    {
      id: 'DETECT',
      label: 'Detection',
      sublabel: 'Raw Telemetry & Feeds',
      agent: 'Detection Agent',
      icon: <Radar className="w-4 h-4" />,
    },
    {
      id: 'ANALYZE',
      label: 'Analysis',
      sublabel: 'Casualty & Risk Matrix',
      agent: 'Situation Analysis Agent',
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      id: 'PRIORITIZE',
      label: 'Prioritization',
      sublabel: 'Triage Weighted Rank',
      agent: 'Prioritization Agent',
      icon: <AlertTriangle className="w-4 h-4" />,
    },
    {
      id: 'ALLOCATE',
      label: 'Allocation',
      sublabel: 'Logistics Matching',
      agent: 'Resource Allocation Agent',
      icon: <Boxes className="w-4 h-4" />,
    },
    {
      id: 'COORDINATE',
      label: 'Coordination',
      sublabel: 'Team Routing & ETA',
      agent: 'Rescue Coordination Agent',
      icon: <Truck className="w-4 h-4" />,
    },
    {
      id: 'APPROVAL',
      label: 'Human Gate',
      sublabel: 'Commander Sign-off',
      agent: 'Incident Commander',
      icon: <UserCheck className="w-4 h-4" />,
      isHumanGate: true,
    },
    {
      id: 'RESPOND',
      label: 'Response',
      sublabel: 'Field Mobilization',
      agent: 'Rescue Squads & EMS',
      icon: <CheckCircle className="w-4 h-4" />,
    },
    {
      id: 'MONITOR',
      label: 'Monitoring',
      sublabel: 'Telemetry Feedback Loop',
      agent: 'Central Coordinator',
      icon: <Activity className="w-4 h-4" />,
    },
  ];

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            ReliefVerse Agentic Workflow Pipeline
          </h3>
          <span className="text-[11px] text-slate-500 hidden md:inline">
            (Autonomous Agent Cascade with Human-in-the-Loop Safety Gate)
          </span>
        </div>
        <div className="text-[11px] text-amber-400 font-mono mt-1 sm:mt-0 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
          ACTIVE STATE: {currentStep}
        </div>
      </div>

      {/* Pipeline Steps Grid / Flow */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 relative">
        {steps.map((step, idx) => {
          const isActive = step.id === currentStep;
          const isPast =
            steps.findIndex((s) => s.id === currentStep) > idx;

          return (
            <button
              key={step.id}
              onClick={() => onSelectStep && onSelectStep(step.id)}
              className={`relative flex flex-col items-center text-center p-2.5 rounded-lg border transition-all cursor-pointer ${
                isActive
                  ? step.isHumanGate
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 ring-2 ring-amber-400/30'
                    : 'bg-blue-600/20 border-blue-400 text-blue-200 ring-2 ring-blue-400/30 shadow-lg shadow-blue-500/10'
                  : isPast
                  ? 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:border-slate-600'
                  : 'bg-slate-950/40 border-slate-800/60 text-slate-500 hover:text-slate-400'
              }`}
            >
              {/* Step Number */}
              <div className="absolute top-1.5 left-2 text-[9px] font-mono opacity-50">
                0{idx + 1}
              </div>

              {/* Icon Container */}
              <div
                className={`w-7 h-7 rounded-md flex items-center justify-center mb-1.5 mt-1 ${
                  step.isHumanGate
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : isActive
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {step.icon}
              </div>

              {/* Title & Agent */}
              <div className="text-[11px] font-bold text-slate-100 whitespace-nowrap">
                {step.label}
              </div>
              <div className="text-[9px] text-slate-400 truncate max-w-full font-mono mt-0.5">
                {step.agent}
              </div>

              {/* Human Gate Tag */}
              {step.isHumanGate && (
                <span className="mt-1 text-[8px] uppercase tracking-wider font-extrabold bg-amber-500/20 text-amber-300 px-1 py-0.2 rounded border border-amber-500/40">
                  Human Sign-off
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
