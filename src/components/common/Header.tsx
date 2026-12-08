import React, { useState, useEffect } from 'react';
import {
  Shield,
  Bell,
  PlayCircle,
  Bot,
  User,
  AlertTriangle,
  ChevronDown,
  Clock,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { AIRecommendationDecision, EmergencyAlert } from '../../types/disaster';

interface HeaderProps {
  onOpenCopilot: () => void;
  onTriggerDemoScenario: () => void;
  pendingDecisions: AIRecommendationDecision[];
  alerts: EmergencyAlert[];
  onOpenDecisionModal: (decision: AIRecommendationDecision) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenCopilot,
  onTriggerDemoScenario,
  pendingDecisions,
  alerts,
  onOpenDecisionModal,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
      setCurrentDate(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalNotifications = pendingDecisions.length + alerts.filter((a) => a.status === 'APPROVED' || a.status === 'BROADCASTED').length;

  return (
    <header className="h-16 bg-slate-900/95 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-[1100] backdrop-blur-md">
      {/* Brand & Command Center Title */}
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-black">
          <Shield className="w-6 h-6 text-slate-950" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-1.5">
              <span>RELIEFVERSE</span>
              <span className="text-amber-400">AI</span>
            </h1>
            <span className="hidden sm:inline-block text-[10px] font-mono uppercase bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
              v2.4-Ecosystem
            </span>
          </div>
          <div className="text-[11px] font-semibold text-slate-400 tracking-wide flex items-center gap-1.5">
            <span>AI Disaster Command Center</span>
            <span>·</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              SYSTEM: OPERATIONAL
            </span>
          </div>
        </div>
      </div>

      {/* Center: Live Real-time Clock */}
      <div className="hidden lg:flex items-center gap-3 bg-slate-950/70 border border-slate-800 px-3.5 py-1.5 rounded-lg text-xs font-mono text-slate-300">
        <Clock className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-slate-400">{currentDate}</span>
        <span className="text-amber-300 font-bold">{currentTime} UTC</span>
      </div>

      {/* Right Actions: Demo Scenario, Copilot, Notifications, Profile */}
      <div className="flex items-center gap-2.5">
        {/* Demo Disaster Scenario Button */}
        <button
          onClick={onTriggerDemoScenario}
          className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs shadow-md shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <PlayCircle className="w-4 h-4 fill-slate-950 text-amber-500" />
          <span className="hidden sm:inline">Demo Disaster Scenario</span>
          <span className="sm:hidden">Demo</span>
        </button>

        {/* AI Copilot Button */}
        <button
          onClick={onOpenCopilot}
          className="flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 font-semibold px-3 py-1.5 rounded-lg text-xs transition-colors"
        >
          <Bot className="w-4 h-4 text-blue-400" />
          <span className="hidden md:inline">AI Copilot</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {totalNotifications > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold flex items-center justify-center">
                {totalNotifications}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 font-bold text-slate-200">
                <span>Command Notifications</span>
                <span className="text-[10px] text-amber-400">
                  {pendingDecisions.length} Decisions Pending
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 py-2">
                {pendingDecisions.length === 0 && (
                  <div className="text-center py-4 text-slate-500">
                    No pending human approvals. Systems nominal.
                  </div>
                )}
                {pendingDecisions.map((dec) => (
                  <div
                    key={dec.id}
                    onClick={() => {
                      setShowNotifications(false);
                      onOpenDecisionModal(dec);
                    }}
                    className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between font-bold text-amber-300 text-[11px]">
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                        Human Approval Needed
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{dec.id}</span>
                    </div>
                    <div className="text-slate-200 text-xs mt-1 font-semibold">{dec.title}</div>
                    <div className="text-slate-400 text-[10px] mt-0.5 line-clamp-1">{dec.summary}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Card */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden xl:block text-left">
            <div className="text-xs font-bold text-slate-200 leading-tight">Commander R. Vance</div>
            <div className="text-[10px] font-mono text-slate-400">Duty Lead · Operations</div>
          </div>
        </div>
      </div>
    </header>
  );
};
