import React, { useState } from 'react';
import {
  RescueTeam,
  Incident,
  TeamAvailability,
  TeamSpecialization,
} from '../../types/disaster';
import {
  Truck,
  Shield,
  Clock,
  MapPin,
  Radio,
  UserCheck,
  CheckCircle,
  AlertTriangle,
  Play,
  ArrowRight,
} from 'lucide-react';

interface RescueCoordinationViewProps {
  rescueTeams: RescueTeam[];
  incidents: Incident[];
  onAssignTeam: (teamId: string, incidentId: string) => void;
  onUpdateTeamStatus: (teamId: string, newStatus: TeamAvailability) => void;
}

export const RescueCoordinationView: React.FC<RescueCoordinationViewProps> = ({
  rescueTeams,
  incidents,
  onAssignTeam,
  onUpdateTeamStatus,
}) => {
  const [selectedIncidentMap, setSelectedIncidentMap] = useState<Record<string, string>>({});
  const [filterSpec, setFilterSpec] = useState<string>('ALL');

  const getStatusBadge = (status: TeamAvailability) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'ASSIGNED':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'EN_ROUTE':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse';
      case 'ON_SITE':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'COMPLETED':
        return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  const filteredTeams = rescueTeams.filter(
    (t) => filterSpec === 'ALL' || t.specialization === filterSpec
  );

  const handleAssignClick = (teamId: string) => {
    const incId = selectedIncidentMap[teamId] || incidents[0]?.id;
    if (incId) {
      onAssignTeam(teamId, incId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Rescue Coordination & Tactical Dispatch</span>
            <span className="text-xs font-mono bg-blue-500/10 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded">
              {rescueTeams.length} Operational Squads
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time tracking of specialized rescue units, GPS location telemetry, ETA calculation, and tactical incident dispatch.
          </p>
        </div>

        {/* Filter Specialization */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Specialization:</span>
          <select
            value={filterSpec}
            onChange={(e) => setFilterSpec(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200"
          >
            <option value="ALL">All Specializations</option>
            <option value="Flood Rescue">Flood Rescue</option>
            <option value="Medical Triage">Medical Triage</option>
            <option value="Search & Rescue">Search & Rescue</option>
            <option value="Fire & Hazmat">Fire & Hazmat</option>
            <option value="Logistics & Supply">Logistics & Supply</option>
          </select>
        </div>
      </div>

      {/* Rescue Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTeams.map((team) => {
          const isAssigned = team.availability !== 'AVAILABLE';
          return (
            <div
              key={team.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between text-xs space-y-3"
            >
              <div>
                {/* Top: ID, Name, Status Badge */}
                <div className="flex items-start justify-between pb-2 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {team.id}
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-100 text-sm">{team.name}</h4>
                      <span className="text-[10px] text-cyan-400 font-semibold">
                        {team.specialization} · {team.membersCount} Specialists
                      </span>
                    </div>
                  </div>

                  <span
                    className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(
                      team.availability
                    )}`}
                  >
                    {team.availability}
                  </span>
                </div>

                {/* Details List */}
                <div className="space-y-2 pt-2 text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      Location:
                    </span>
                    <span className="font-semibold text-slate-200">{team.currentLocation}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Arrival / ETA:
                    </span>
                    <span className="font-mono text-amber-300 font-bold">
                      {team.etaMinutes !== undefined && team.etaMinutes > 0
                        ? `${team.etaMinutes} minutes`
                        : team.availability === 'ON_SITE'
                        ? 'On Scene Active'
                        : 'Stationary Standby'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                      Commander:
                    </span>
                    <span className="text-slate-200">{team.commanderName}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Radio className="w-3.5 h-3.5 text-slate-500" />
                      Radio Channel:
                    </span>
                    <span className="font-mono text-cyan-300">{team.contactFreq}</span>
                  </div>

                  {team.currentAssignment && (
                    <div className="bg-blue-950/40 border border-blue-900/50 p-2 rounded text-[11px] text-blue-200 mt-1">
                      <strong className="text-blue-300">Active Assignment: </strong>
                      {team.currentAssignment}
                    </div>
                  )}

                  {/* Equipment Chips */}
                  <div className="pt-1">
                    <div className="text-[10px] text-slate-400 mb-1">Assigned Equipment:</div>
                    <div className="flex flex-wrap gap-1">
                      {team.equipment.map((eq, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded text-[10px] border border-slate-800"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Assignment & Status Actions */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                {team.availability === 'AVAILABLE' ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedIncidentMap[team.id] || incidents[0]?.id || ''}
                      onChange={(e) =>
                        setSelectedIncidentMap({
                          ...selectedIncidentMap,
                          [team.id]: e.target.value,
                        })
                      }
                      className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200"
                    >
                      {incidents.map((inc) => (
                        <option key={inc.id} value={inc.id}>
                          {inc.id}: {inc.title}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleAssignClick(team.id)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-xs transition-colors shrink-0 shadow-sm"
                    >
                      Assign Team
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Update Tactical Status:</span>
                    <div className="flex items-center gap-1">
                      {team.availability === 'ASSIGNED' && (
                        <button
                          onClick={() => onUpdateTeamStatus(team.id, 'EN_ROUTE')}
                          className="px-2 py-1 bg-amber-600/80 hover:bg-amber-600 text-white rounded font-bold"
                        >
                          Mark En Route
                        </button>
                      )}
                      {team.availability === 'EN_ROUTE' && (
                        <button
                          onClick={() => onUpdateTeamStatus(team.id, 'ON_SITE')}
                          className="px-2 py-1 bg-purple-600/80 hover:bg-purple-600 text-white rounded font-bold"
                        >
                          Mark On Site
                        </button>
                      )}
                      {team.availability === 'ON_SITE' && (
                        <button
                          onClick={() => onUpdateTeamStatus(team.id, 'COMPLETED')}
                          className="px-2 py-1 bg-emerald-600/80 hover:bg-emerald-600 text-white rounded font-bold"
                        >
                          Complete Mission
                        </button>
                      )}
                      {team.availability === 'COMPLETED' && (
                        <button
                          onClick={() => onUpdateTeamStatus(team.id, 'AVAILABLE')}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold"
                        >
                          Reset to Available
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
