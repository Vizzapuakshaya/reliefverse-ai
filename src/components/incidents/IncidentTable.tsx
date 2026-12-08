import React, { useState } from 'react';
import {
  Incident,
  PriorityLevel,
  SeverityLevel,
  DisasterType,
  IncidentStatus,
} from '../../types/disaster';
import {
  Search,
  Filter,
  ArrowUpDown,
  Plus,
  Shield,
  Eye,
  AlertTriangle,
  Info,
  CheckCircle,
} from 'lucide-react';

interface IncidentTableProps {
  incidents: Incident[];
  onOpenAddModal: () => void;
  onSelectIncident: (incident: Incident) => void;
  onDispatchAction?: (incident: Incident) => void;
}

export const IncidentTable: React.FC<IncidentTableProps> = ({
  incidents,
  onOpenAddModal,
  onSelectIncident,
  onDispatchAction,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [sortField, setSortField] = useState<keyof Incident>('priority');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedExplainingIncident, setSelectedExplainingIncident] = useState<Incident | null>(null);

  // Priority mapping for sorting
  const priorityWeight: Record<PriorityLevel, number> = {
    CRITICAL: 4,
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
  };

  const severityWeight: Record<SeverityLevel, number> = {
    CRITICAL: 4,
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
  };

  // Filter and sort incidents
  const filteredIncidents = incidents
    .filter((inc) => {
      const matchSearch =
        inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = filterType === 'ALL' || inc.type === filterType;
      const matchPriority = filterPriority === 'ALL' || inc.priority === filterPriority;
      const matchStatus = filterStatus === 'ALL' || inc.status === filterStatus;
      return matchSearch && matchType && matchPriority && matchStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'priority') {
        comparison = priorityWeight[b.priority] - priorityWeight[a.priority];
      } else if (sortField === 'severity') {
        comparison = severityWeight[b.severity] - severityWeight[a.severity];
      } else if (sortField === 'affectedPeople') {
        comparison = b.affectedPeople - a.affectedPeople;
      } else if (sortField === 'riskLevel') {
        comparison = b.riskLevel - a.riskLevel;
      } else {
        comparison = String(a[sortField]).localeCompare(String(b[sortField]));
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  const toggleSort = (field: keyof Incident) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getPriorityBadge = (p: PriorityLevel) => {
    switch (p) {
      case 'CRITICAL':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'HIGH':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'MEDIUM':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'LOW':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
    }
  };

  const getSeverityBadge = (s: SeverityLevel) => {
    switch (s) {
      case 'CRITICAL':
        return 'text-rose-400 font-bold';
      case 'HIGH':
        return 'text-orange-400 font-semibold';
      case 'MEDIUM':
        return 'text-amber-400';
      case 'LOW':
        return 'text-emerald-400';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Incident Prioritization Queue</span>
            <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
              {filteredIncidents.length} Active
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time multi-agent triage ranking based on casualty rate, infrastructure risk, and asset availability.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs shadow-md shadow-amber-500/20 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Disaster Incident</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center gap-3 text-xs shadow-md">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, title, or location..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Filter Type */}
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[11px]">Type:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
          >
            <option value="ALL">All Types</option>
            <option value="Flood">Flood</option>
            <option value="Landslide">Landslide</option>
            <option value="Industrial Accident">Industrial Accident</option>
            <option value="Cyclone">Cyclone</option>
            <option value="Earthquake">Earthquake</option>
            <option value="Fire">Fire</option>
          </select>
        </div>

        {/* Filter Priority */}
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[11px]">Priority:</span>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>

        {/* Filter Status */}
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[11px]">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">NEW</option>
            <option value="ANALYZED">ANALYZED</option>
            <option value="DISPATCHED">DISPATCHED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </div>
      </div>

      {/* Incident Priority Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[11px] font-mono uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-3.5">
                  <button
                    onClick={() => toggleSort('id')}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    <span>ID</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3.5">Type & Location</th>
                <th className="py-3 px-3.5 text-center">
                  <button
                    onClick={() => toggleSort('affectedPeople')}
                    className="flex items-center gap-1 hover:text-white mx-auto"
                  >
                    <span>Affected</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3.5">
                  <button
                    onClick={() => toggleSort('severity')}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    <span>Severity</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3.5">Urgency</th>
                <th className="py-3 px-3.5 text-center">
                  <button
                    onClick={() => toggleSort('riskLevel')}
                    className="flex items-center gap-1 hover:text-white mx-auto"
                  >
                    <span>Risk Index</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3.5">
                  <button
                    onClick={() => toggleSort('priority')}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    <span>Priority</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5">AI Recommendation</th>
                <th className="py-3 px-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500">
                    No active incidents matched the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredIncidents.map((inc) => (
                  <tr
                    key={inc.id}
                    className="hover:bg-slate-850/60 transition-colors group cursor-pointer"
                    onClick={() => onSelectIncident(inc)}
                  >
                    {/* Incident ID */}
                    <td className="py-3.5 px-3.5 font-mono font-bold text-amber-400 whitespace-nowrap">
                      {inc.id}
                    </td>

                    {/* Disaster Type & Location */}
                    <td className="py-3.5 px-3.5">
                      <div className="font-bold text-slate-100">{inc.title}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{inc.location}</div>
                    </td>

                    {/* Affected & Injured */}
                    <td className="py-3.5 px-3.5 text-center">
                      <div className="font-bold text-slate-200">{inc.affectedPeople.toLocaleString()}</div>
                      <div className="text-[10px] text-rose-400 font-semibold">
                        {inc.injuredPeople} injured · {inc.missingPeople} missing
                      </div>
                    </td>

                    {/* Severity */}
                    <td className="py-3.5 px-3.5">
                      <span className={getSeverityBadge(inc.severity)}>{inc.severity}</span>
                    </td>

                    {/* Urgency */}
                    <td className="py-3.5 px-3.5">
                      <span
                        className={`text-[11px] font-mono ${
                          inc.urgency === 'IMMEDIATE' ? 'text-rose-400 font-bold' : 'text-slate-300'
                        }`}
                      >
                        {inc.urgency}
                      </span>
                    </td>

                    {/* Risk Index */}
                    <td className="py-3.5 px-3.5 text-center font-mono">
                      <div className="inline-block bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-bold text-slate-200">
                        {inc.riskLevel}/100
                      </div>
                    </td>

                    {/* Priority Level (with Rationale Explainer button) */}
                    <td className="py-3.5 px-3.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border ${getPriorityBadge(
                            inc.priority
                          )}`}
                        >
                          {inc.priority}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedExplainingIncident(inc);
                          }}
                          title="View Agent Prioritization Rationale"
                          className="text-slate-400 hover:text-amber-400 p-0.5 rounded"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-3.5">
                      <span className="font-mono text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                        {inc.status}
                      </span>
                    </td>

                    {/* AI Recommendation */}
                    <td className="py-3.5 px-3.5 max-w-xs">
                      <p className="text-[11px] text-slate-300 line-clamp-2">
                        {inc.aiRecommendation || 'Triage analysis completed.'}
                      </p>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectIncident(inc);
                        }}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold mr-1.5"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {onDispatchAction && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDispatchAction(inc);
                          }}
                          className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-colors"
                        >
                          Dispatch
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Prioritization Rationale Dialog Modal */}
      {selectedExplainingIncident && (
        <div className="fixed inset-0 z-[2100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 max-w-md w-full text-slate-200 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-400" />
                <h4 className="font-bold text-sm text-white">AI Prioritization Rationale</h4>
              </div>
              <button
                onClick={() => setSelectedExplainingIncident(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Incident:</span>
                <span className="font-bold text-amber-300">
                  {selectedExplainingIncident.id} ({selectedExplainingIncident.type})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Assigned Priority:</span>
                <span
                  className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border ${getPriorityBadge(
                    selectedExplainingIncident.priority
                  )}`}
                >
                  {selectedExplainingIncident.priority}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Calculated Risk Index:</span>
                <span className="font-mono font-bold text-rose-400">
                  {selectedExplainingIncident.riskLevel} / 100
                </span>
              </div>
            </div>

            <div className="text-xs">
              <div className="text-slate-400 font-semibold mb-1">
                Emergency Prioritization Agent Explanation:
              </div>
              <p className="text-slate-200 bg-blue-950/30 border border-blue-900/50 p-3 rounded-lg leading-relaxed">
                {selectedExplainingIncident.priorityRationale}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedExplainingIncident(null)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
