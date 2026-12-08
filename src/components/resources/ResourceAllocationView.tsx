import React, { useState } from 'react';
import {
  ResourceCategory,
  Incident,
  AIRecommendationDecision,
} from '../../types/disaster';
import {
  Boxes,
  Sparkles,
  CheckCircle,
  Sliders,
  XCircle,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Package,
} from 'lucide-react';

interface ResourceAllocationViewProps {
  resources: ResourceCategory[];
  incidents: Incident[];
  onTriggerAllocationRecommendation: (
    incident: Incident,
    customAlloc: any
  ) => void;
  onOpenDecisionModal: (decision: AIRecommendationDecision) => void;
}

export const ResourceAllocationView: React.FC<ResourceAllocationViewProps> = ({
  resources,
  incidents,
  onTriggerAllocationRecommendation,
  onOpenDecisionModal,
}) => {
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(
    incidents[0]?.id || ''
  );

  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId);

  // Quick resource map helper
  const getResourceAvailable = (nameSnippet: string) => {
    const found = resources.find((r) =>
      r.name.toLowerCase().includes(nameSnippet.toLowerCase())
    );
    return found ? found.available : 0;
  };

  const [customBoats, setCustomBoats] = useState<number>(5);
  const [customTeams, setCustomTeams] = useState<number>(3);
  const [customAmbulances, setCustomAmbulances] = useState<number>(2);
  const [customFoodKits, setCustomFoodKits] = useState<number>(500);

  const handleRecommendAllocation = () => {
    if (!selectedIncident) return;

    // Dispatch synthetic or Gemini recommendation packet to Human Gate
    const req = selectedIncident.requiredResources;
    onTriggerAllocationRecommendation(selectedIncident, {
      boats: Math.min(req.boats || 5, getResourceAvailable('Boat')),
      rescueTeams: Math.min(req.rescueTeams || 2, getResourceAvailable('Rescue Team')),
      ambulances: Math.min(req.ambulances || 3, getResourceAvailable('Ambulance')),
      foodKits: Math.min(req.foodKits || 500, getResourceAvailable('Food')),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Logistics & Resource Allocation Center</span>
            <span className="text-xs font-mono bg-blue-500/10 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded">
              Depot Buffer Optimization
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time tracking of regional stockpile reserves, allocated field supplies, and emergency demands.
          </p>
        </div>
      </div>

      {/* Resource Inventory Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {resources.map((res) => {
          const percentRemaining = Math.round((res.available / res.total) * 100);
          const isLow = percentRemaining < 25;

          return (
            <div
              key={res.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-md flex flex-col justify-between text-xs"
            >
              <div>
                <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                  <span className="font-semibold text-slate-300 truncate">{res.name}</span>
                  <span
                    className={`font-mono font-bold text-[10px] ${
                      isLow ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {percentRemaining}%
                  </span>
                </div>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-bold text-white">
                    {res.available.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-slate-400">/ {res.total} {res.unit}</span>
                </div>

                {/* Capacity Progress Bar */}
                <div className="w-full bg-slate-950 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isLow ? 'bg-rose-500' : percentRemaining < 50 ? 'bg-amber-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${percentRemaining}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 mt-2 border-t border-slate-800/80 grid grid-cols-2 text-[10px] text-slate-400 font-mono">
                <div>Allocated: <span className="text-slate-200">{res.allocated}</span></div>
                <div className="text-right">Needed: <span className="text-amber-400">{res.required}</span></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Intelligent Resource Matching Interface */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl text-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Agentic Logistical Matching Module
            </div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Boxes className="w-4 h-4 text-amber-400" />
              <span>Incident Demands vs Regional Available Inventory</span>
            </h3>
          </div>

          {/* Incident Selector */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Target Incident:</span>
            <select
              value={selectedIncidentId}
              onChange={(e) => setSelectedIncidentId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-amber-300 font-semibold focus:outline-none focus:border-amber-400"
            >
              {incidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.id}: {inc.title} ({inc.priority})
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedIncident ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Required by Incident */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="font-bold text-slate-200 flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-rose-400">Field Requirements</span>
                <span className="text-[10px] font-mono text-slate-400">
                  {selectedIncident.id}
                </span>
              </div>
              <ul className="space-y-2 text-slate-300">
                <li className="flex justify-between">
                  <span>Inflatable Boats:</span>
                  <span className="font-bold text-slate-100 font-mono">
                    {selectedIncident.requiredResources.boats} boats
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Rescue Squads:</span>
                  <span className="font-bold text-slate-100 font-mono">
                    {selectedIncident.requiredResources.rescueTeams} squads
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Emergency Ambulances:</span>
                  <span className="font-bold text-slate-100 font-mono">
                    {selectedIncident.requiredResources.ambulances} units
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Emergency Food Ration Kits:</span>
                  <span className="font-bold text-slate-100 font-mono">
                    {selectedIncident.requiredResources.foodKits} kits
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Potable Water:</span>
                  <span className="font-bold text-slate-100 font-mono">
                    {selectedIncident.requiredResources.waterLiters} Liters
                  </span>
                </li>
              </ul>
            </div>

            {/* Currently Available in Depot */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="font-bold text-slate-200 flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-emerald-400">Available in Central Reserves</span>
                <span className="text-[10px] font-mono text-slate-400">Live Buffer</span>
              </div>
              <ul className="space-y-2 text-slate-300">
                <li className="flex justify-between">
                  <span>Inflatable Boats:</span>
                  <span className="font-bold text-cyan-300 font-mono">
                    {getResourceAvailable('Boat')} boats available
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Rescue Squads:</span>
                  <span className="font-bold text-blue-300 font-mono">
                    {getResourceAvailable('Rescue Team')} squads available
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Emergency Ambulances:</span>
                  <span className="font-bold text-rose-300 font-mono">
                    {getResourceAvailable('Ambulance')} units available
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Emergency Food Ration Kits:</span>
                  <span className="font-bold text-amber-300 font-mono">
                    {getResourceAvailable('Food')} kits available
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Potable Water:</span>
                  <span className="font-bold text-cyan-300 font-mono">
                    {getResourceAvailable('Water')} Liters available
                  </span>
                </li>
              </ul>
            </div>

            {/* Agentic Recommendation & Action Panel */}
            <div className="bg-blue-950/30 border border-blue-900/60 rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-1.5 font-bold text-blue-300 border-b border-blue-900/50 pb-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>AI Agent Resource Allocation Recommendation</span>
                </div>

                <div className="mt-2 text-slate-200 space-y-1.5">
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    The <strong>Resource Allocation Agent</strong> recommends matching:
                  </p>
                  <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 space-y-1 text-slate-200 font-mono text-[11px]">
                    <div>✔ Allocate {selectedIncident.requiredResources.boats} Inflatable Boats</div>
                    <div>✔ Allocate {selectedIncident.requiredResources.rescueTeams} Rescue Squads</div>
                    <div>✔ Allocate {selectedIncident.requiredResources.ambulances} Ambulances</div>
                    <div>✔ Allocate {selectedIncident.requiredResources.foodKits} Ration Packs</div>
                  </div>
                  <div className="text-[10px] text-amber-300 font-semibold pt-1">
                    * Retains 20% safety margin in central depot for secondary contingencies.
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-blue-900/50 flex flex-wrap gap-2">
                <button
                  onClick={handleRecommendAllocation}
                  className="flex-1 py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
                >
                  <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                  Submit to Human Gate
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">
            No incident selected.
          </div>
        )}
      </div>
    </div>
  );
};
