import React from 'react';
import {
  Incident,
  ResourceCategory,
  RescueTeam,
  Shelter,
  Hospital,
  AIRecommendationDecision,
  ActivityLogItem,
} from '../../types/disaster';
import {
  AlertOctagon,
  AlertTriangle,
  Truck,
  HeartPulse,
  Home,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  CheckCircle2,
  Sliders,
  XCircle,
} from 'lucide-react';
import { DisasterMap } from '../map/DisasterMap';
import { WorkflowDiagram } from '../common/WorkflowDiagram';

interface CommandDashboardProps {
  incidents: Incident[];
  resources: ResourceCategory[];
  rescueTeams: RescueTeam[];
  shelters: Shelter[];
  hospitals: Hospital[];
  decisions: AIRecommendationDecision[];
  activityLogs: ActivityLogItem[];
  onNavigateToTab: (tab: any) => void;
  onSelectIncident: (incident: Incident) => void;
  onOpenDecisionModal: (decision: AIRecommendationDecision) => void;
  onOpenAddModalWithCoords?: (lat: number, lng: number) => void;
}

export const CommandDashboard: React.FC<CommandDashboardProps> = ({
  incidents,
  resources,
  rescueTeams,
  shelters,
  hospitals,
  decisions,
  activityLogs,
  onNavigateToTab,
  onSelectIncident,
  onOpenDecisionModal,
  onOpenAddModalWithCoords,
}) => {
  // Metric calculations
  const activeDisastersCount = incidents.filter((i) => i.status !== 'RESOLVED').length;
  const criticalIncidentsCount = incidents.filter(
    (i) => i.priority === 'CRITICAL' && i.status !== 'RESOLVED'
  ).length;
  const availableTeamsCount = rescueTeams.filter((t) => t.availability === 'AVAILABLE').length;

  const totalShelterCapacity = shelters.reduce((sum, s) => sum + s.capacity, 0);
  const totalShelterOccupied = shelters.reduce((sum, s) => sum + s.occupied, 0);
  const shelterCapacityPercent =
    totalShelterCapacity > 0
      ? Math.round((totalShelterOccupied / totalShelterCapacity) * 100)
      : 0;

  const totalIcuBeds = hospitals.reduce((sum, h) => sum + h.icuTotal, 0);
  const availableIcuBeds = hospitals.reduce((sum, h) => sum + h.icuAvailable, 0);

  const pendingDecisions = decisions.filter((d) => d.status === 'PENDING');

  return (
    <div className="space-y-6">
      {/* 1. Agentic Workflow Banner */}
      <WorkflowDiagram currentStep="APPROVAL" onSelectStep={() => onNavigateToTab('agents')} />

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Active Disasters */}
        <div
          onClick={() => onNavigateToTab('incidents')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 shadow-md cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Active Disasters</span>
            <AlertOctagon className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-white font-mono">{activeDisastersCount}</div>
            <div className="text-[10px] text-amber-400 font-medium flex items-center gap-1 mt-0.5">
              <span>● 3 Under AI Triage</span>
            </div>
          </div>
        </div>

        {/* Critical Incidents */}
        <div
          onClick={() => onNavigateToTab('incidents')}
          className="bg-slate-900 border border-rose-900/40 hover:border-rose-700/60 rounded-xl p-3.5 shadow-md cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold text-rose-300">Critical Priority</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-rose-400 font-mono">
              {criticalIncidentsCount}
            </div>
            <div className="text-[10px] text-rose-400/90 font-medium mt-0.5">
              Urgent intervention
            </div>
          </div>
        </div>

        {/* Rescue Teams Available */}
        <div
          onClick={() => onNavigateToTab('rescue')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 shadow-md cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Rescue Squads</span>
            <Truck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-white font-mono">
              {availableTeamsCount}{' '}
              <span className="text-xs text-slate-400 font-normal">/ {rescueTeams.length}</span>
            </div>
            <div className="text-[10px] text-emerald-400 font-medium mt-0.5">
              {availableTeamsCount} Units Ready
            </div>
          </div>
        </div>

        {/* Medical Resources (ICU) */}
        <div
          onClick={() => onNavigateToTab('shelters')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 shadow-md cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Medical ICU</span>
            <HeartPulse className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-white font-mono">
              {availableIcuBeds}{' '}
              <span className="text-xs text-slate-400 font-normal">/ {totalIcuBeds}</span>
            </div>
            <div className="text-[10px] text-cyan-400 font-medium mt-0.5">
              Beds Open across trauma hubs
            </div>
          </div>
        </div>

        {/* Shelter Capacity */}
        <div
          onClick={() => onNavigateToTab('shelters')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 shadow-md cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Shelter Surge</span>
            <Home className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-white font-mono">
              {shelterCapacityPercent}%
            </div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
              {totalShelterOccupied.toLocaleString()} / {totalShelterCapacity.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Pending AI Decisions */}
        <div
          onClick={() => {
            if (pendingDecisions[0]) {
              onOpenDecisionModal(pendingDecisions[0]);
            } else {
              onNavigateToTab('resources');
            }
          }}
          className="bg-slate-900 border border-amber-500/50 hover:border-amber-400 rounded-xl p-3.5 shadow-md cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-amber-300">
            <span className="text-[11px] font-semibold">Pending Decisions</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-amber-400 font-mono">
              {pendingDecisions.length}
            </div>
            <div className="text-[10px] text-amber-300 font-bold mt-0.5">
              Requires Commander Sign-off
            </div>
          </div>
        </div>
      </div>

      {/* 3. Interactive Map & Live Critical Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Disaster Map */}
        <div className="lg:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Geospatial Incident Command Map</span>
            </h3>
            <button
              onClick={() => onNavigateToTab('map')}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-semibold"
            >
              <span>Full Screen Tactical Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <DisasterMap
            incidents={incidents}
            rescueTeams={rescueTeams}
            shelters={shelters}
            hospitals={hospitals}
            onSelectIncident={onSelectIncident}
            onOpenAddIncidentWithCoords={onOpenAddModalWithCoords}
          />
        </div>

        {/* Right Col: Pending Human Gate Approvals & Activity Feed */}
        <div className="space-y-4">
          {/* Pending AI Decisions Queue Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg text-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h4 className="font-bold text-slate-100">Human Approval Queue</h4>
              </div>
              <span className="font-mono text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                {pendingDecisions.length} PENDING
              </span>
            </div>

            {pendingDecisions.length === 0 ? (
              <div className="text-center py-6 text-slate-500">
                All AI recommendations have been evaluated.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {pendingDecisions.map((dec) => (
                  <div
                    key={dec.id}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 transition-colors space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-slate-200 line-clamp-1">{dec.title}</span>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded shrink-0">
                        {dec.confidence}% Conf.
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2">{dec.summary}</p>

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => onOpenDecisionModal(dec)}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-xs transition-colors flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Review & Decide</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity Logs Stream */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg text-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-slate-100 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Command Center Activity Stream</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500">Live Telemetry</span>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {activityLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="p-2 rounded bg-slate-950/60 border border-slate-800/60 flex items-start gap-2 text-[11px]"
                >
                  <span className="font-mono text-[9px] text-slate-500 shrink-0 mt-0.5">
                    {log.timestamp}
                  </span>
                  <div className="text-slate-300">
                    <span className="font-semibold text-slate-200">[{log.source}] </span>
                    <span>{log.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
