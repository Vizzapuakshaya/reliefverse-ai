import React from 'react';
import { Incident, RescueTeam } from '../../types/disaster';
import {
  AlertTriangle,
  X,
  MapPin,
  Users,
  Shield,
  Activity,
  Truck,
  Sparkles,
  CloudRain,
  CheckCircle,
} from 'lucide-react';

interface IncidentDetailModalProps {
  incident: Incident | null;
  assignedTeams: RescueTeam[];
  onClose: () => void;
  onDispatchTeamClick?: (incident: Incident) => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  incident,
  assignedTeams,
  onClose,
  onDispatchTeamClick,
}) => {
  if (!incident) return null;

  return (
    <div className="fixed inset-0 z-[2050] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-amber-400 font-bold text-xs bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                {incident.id}
              </span>
              <span className="text-xs font-bold text-rose-400 font-mono">
                {incident.priority} PRIORITY
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                STATUS: {incident.status}
              </span>
            </div>
            <h3 className="text-base font-bold text-white mt-1.5">{incident.title}</h3>
            <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              <span>
                {incident.location} ({incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)})
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-4 gap-2 text-center bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div>
              <span className="text-[10px] text-slate-400">Affected Population</span>
              <div className="text-sm font-bold text-white font-mono mt-0.5">
                {incident.affectedPeople.toLocaleString()}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-slate-400">Casualties / Injured</span>
              <div className="text-sm font-bold text-rose-400 font-mono mt-0.5">
                {incident.injuredPeople}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-slate-400">Missing Persons</span>
              <div className="text-sm font-bold text-amber-400 font-mono mt-0.5">
                {incident.missingPeople}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-slate-400">Calculated Risk</span>
              <div className="text-sm font-bold text-cyan-400 font-mono mt-0.5">
                {incident.riskLevel}/100
              </div>
            </div>
          </div>

          {/* AI Prioritization Rationale */}
          <div className="bg-blue-950/30 border border-blue-900/60 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-blue-300">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Prioritization & Situation Analysis Agent Assessment</span>
            </div>
            <p className="text-slate-200 leading-relaxed">{incident.priorityRationale}</p>
          </div>

          {/* Environmental Conditions */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                <CloudRain className="w-3.5 h-3.5 text-blue-400" />
                <span>Weather Conditions:</span>
              </div>
              <p className="text-slate-200 font-semibold">{incident.weather}</p>
            </div>
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-slate-400 text-[11px]">Infrastructure Damage:</div>
              <p className="text-amber-400 font-semibold">{incident.damageLevel}</p>
            </div>
          </div>

          {/* Recommended Resources Needed */}
          <div>
            <div className="text-slate-400 font-semibold mb-1.5">
              Field Asset Requirements Matrix:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-400">Boats</span>
                <div className="font-bold text-cyan-300">{incident.requiredResources.boats}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-400">Rescue Teams</span>
                <div className="font-bold text-blue-300">{incident.requiredResources.rescueTeams}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-400">Ambulances</span>
                <div className="font-bold text-rose-300">{incident.requiredResources.ambulances}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[10px] text-slate-400">Food Ration Kits</span>
                <div className="font-bold text-amber-300">{incident.requiredResources.foodKits}</div>
              </div>
            </div>
          </div>

          {/* Assigned Teams */}
          <div>
            <div className="text-slate-400 font-semibold mb-1.5 flex items-center justify-between">
              <span>Assigned First-Response Teams ({assignedTeams.length}):</span>
              {onDispatchTeamClick && (
                <button
                  onClick={() => {
                    onClose();
                    onDispatchTeamClick(incident);
                  }}
                  className="text-amber-400 hover:text-amber-300 font-bold"
                >
                  + Assign Additional Squad →
                </button>
              )}
            </div>

            {assignedTeams.length === 0 ? (
              <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-slate-500 text-center">
                No rescue squads currently assigned to this incident.
              </div>
            ) : (
              <div className="space-y-2">
                {assignedTeams.map((team) => (
                  <div
                    key={team.id}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-200">
                        {team.name} ({team.id})
                      </div>
                      <div className="text-slate-400 text-[10px]">
                        {team.specialization} · Commander: {team.commanderName}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {team.availability}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg text-xs"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
