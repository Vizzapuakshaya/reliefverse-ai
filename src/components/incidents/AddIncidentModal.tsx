import React, { useState } from 'react';
import {
  Sparkles,
  Save,
  RotateCcw,
  X,
  AlertTriangle,
  Loader2,
  Shield,
  Layers,
  MapPin,
  CheckCircle,
} from 'lucide-react';
import {
  DisasterType,
  DamageLevel,
  Incident,
  RequiredResources,
} from '../../types/disaster';
import {
  analyzeIncidentWithAI,
  IncidentAnalysisResponse,
} from '../../services/geminiService';

interface AddIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveIncident: (newIncident: Incident) => void;
  initialCoords?: { lat: number; lng: number };
}

export const AddIncidentModal: React.FC<AddIncidentModalProps> = ({
  isOpen,
  onClose,
  onSaveIncident,
  initialCoords,
}) => {
  if (!isOpen) return null;

  const defaultState = {
    type: 'Flood' as DisasterType,
    title: '',
    location: '',
    latitude: initialCoords?.lat ?? 20.5937,
    longitude: initialCoords?.lng ?? 78.9629,
    affectedPeople: 500,
    injuredPeople: 25,
    missingPeople: 4,
    damageLevel: 'Severe' as DamageLevel,
    weather: 'Heavy Monsoonal Rain, Flash Flood Current Rising',
    availableResources: 'Local municipal pump, 2 inflatable craft, volunteer civic unit',
    notes: 'Civilians stranded on terrace rooftops; access bridge impassable.',
  };

  const [formData, setFormData] = useState(defaultState);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<IncidentAnalysisResponse | null>(null);
  const [analysisSource, setAnalysisSource] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync coords if opened from map click
  React.useEffect(() => {
    if (initialCoords) {
      setFormData((prev) => ({
        ...prev,
        latitude: initialCoords.lat,
        longitude: initialCoords.lng,
      }));
    }
  }, [initialCoords]);

  const handleClear = () => {
    setFormData({
      ...defaultState,
      title: '',
      location: '',
      notes: '',
    });
    setAiAnalysis(null);
    setErrorMsg(null);
  };

  const handleAnalyzeWithAI = async () => {
    if (!formData.location) {
      setErrorMsg('Please enter a location name before analyzing.');
      return;
    }
    setErrorMsg(null);
    setIsAnalyzing(true);

    try {
      const result = await analyzeIncidentWithAI({
        type: formData.type,
        location: formData.location,
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
        affectedPeople: Number(formData.affectedPeople),
        injuredPeople: Number(formData.injuredPeople),
        missingPeople: Number(formData.missingPeople),
        damageLevel: formData.damageLevel,
        weather: formData.weather,
        availableResources: formData.availableResources,
        notes: formData.notes,
      });

      setAiAnalysis(result.analysis);
      setAnalysisSource(result.source);
    } catch (err: any) {
      setErrorMsg(`AI Analysis notice: ${err?.message || 'Unable to reach agent'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!formData.location) {
      setErrorMsg('Location name is required to save the incident.');
      return;
    }

    const incidentId = `INC-${Date.now().toString().slice(-4)}`;
    const title = formData.title || `${formData.type} Emergency at ${formData.location}`;

    const newIncident: Incident = {
      id: incidentId,
      type: formData.type,
      title,
      location: formData.location,
      latitude: Number(formData.latitude),
      longitude: Number(formData.longitude),
      affectedPeople: Number(formData.affectedPeople),
      injuredPeople: Number(formData.injuredPeople),
      missingPeople: Number(formData.missingPeople),
      damageLevel: formData.damageLevel,
      weather: formData.weather,
      availableResources: formData.availableResources,
      notes: formData.notes,
      severity: aiAnalysis?.severity || (formData.affectedPeople > 800 ? 'CRITICAL' : 'HIGH'),
      urgency: aiAnalysis?.urgency || 'HIGH',
      riskLevel: aiAnalysis?.riskLevel || 75,
      priority: aiAnalysis?.priorityScore || (formData.affectedPeople > 800 ? 'CRITICAL' : 'HIGH'),
      priorityRationale:
        aiAnalysis?.priorityRationale ||
        `Triage calculated from ${formData.injuredPeople} injured and ${formData.affectedPeople} affected in high-risk zone.`,
      status: 'ANALYZED',
      requiredResources: aiAnalysis?.requiredResources || {
        boats: formData.type === 'Flood' ? 4 : 0,
        rescueTeams: 2,
        ambulances: 3,
        doctors: 4,
        nurses: 8,
        foodKits: formData.affectedPeople * 2,
        waterLiters: formData.affectedPeople * 5,
        medicalKits: 15,
        drones: 1,
        shelterTents: 10,
      },
      assignedTeamIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiRecommendation:
        aiAnalysis?.recommendedActions?.[0] || 'Deploy forward emergency triage unit immediately.',
      secondaryRisks: aiAnalysis?.secondaryRisks || [
        'Access road collapse delaying emergency vehicles',
        'Contaminated water runoff',
      ],
      recommendedActions: aiAnalysis?.recommendedActions || [
        'Deploy local rescue squads',
        'Issue evacuation bulletin',
      ],
    };

    onSaveIncident(newIncident);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Report New Disaster Incident</h3>
              <p className="text-xs text-slate-400">
                Fuse real-time field telemetry into the multi-agent decision ecosystem
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-lg text-xs">
              {errorMsg}
            </div>
          )}

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Disaster Type */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Disaster Type <span className="text-rose-400">*</span>
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value as DisasterType })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-blue-500"
              >
                <option value="Flood">Flood</option>
                <option value="Earthquake">Earthquake</option>
                <option value="Cyclone">Cyclone</option>
                <option value="Landslide">Landslide</option>
                <option value="Fire">Fire</option>
                <option value="Industrial Accident">Industrial Accident</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Incident Title */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Incident Title / Codename (Optional)
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Flash Flood Sector 7 Breach"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Location */}
            <div className="md:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Location Name / Sector <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Riverside Lowland Settlement, Sector 4"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 pl-8 text-slate-100 focus:outline-none focus:border-blue-500"
                />
                <MapPin className="w-4 h-4 text-slate-500 absolute left-2.5 top-3" />
              </div>
            </div>

            {/* Coordinates */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 font-mono"
              />
            </div>

            {/* People Numbers */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Estimated Affected People
              </label>
              <input
                type="number"
                min="0"
                value={formData.affectedPeople}
                onChange={(e) => setFormData({ ...formData, affectedPeople: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Confirmed Injured People
              </label>
              <input
                type="number"
                min="0"
                value={formData.injuredPeople}
                onChange={(e) => setFormData({ ...formData, injuredPeople: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Missing People</label>
              <input
                type="number"
                min="0"
                value={formData.missingPeople}
                onChange={(e) => setFormData({ ...formData, missingPeople: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100"
              />
            </div>

            {/* Infrastructure Damage Level */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Infrastructure Damage Level
              </label>
              <select
                value={formData.damageLevel}
                onChange={(e) =>
                  setFormData({ ...formData, damageLevel: e.target.value as DamageLevel })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100"
              >
                <option value="Minor">Minor</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
                <option value="Catastrophic">Catastrophic</option>
              </select>
            </div>

            {/* Current Weather Condition */}
            <div className="md:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Current Weather Condition
              </label>
              <input
                type="text"
                value={formData.weather}
                onChange={(e) => setFormData({ ...formData, weather: e.target.value })}
                placeholder="e.g. Torrential rain, wind 55km/h, rising water"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100"
              />
            </div>

            {/* Available Local Resources */}
            <div className="md:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Available Local Resources at Scene
              </label>
              <input
                type="text"
                value={formData.availableResources}
                onChange={(e) => setFormData({ ...formData, availableResources: e.target.value })}
                placeholder="e.g. 2 municipal boats, local volunteers, police outpost"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100"
              />
            </div>

            {/* Additional Information */}
            <div className="md:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Additional Information & Field Notes
              </label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Include access barriers, secondary hazards, elderly trapped, etc."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100"
              />
            </div>
          </div>

          {/* AI Analysis Preview Box */}
          {aiAnalysis && (
            <div className="bg-blue-950/40 border border-blue-800/80 rounded-xl p-4 text-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-blue-900/60">
                <div className="flex items-center gap-2 font-bold text-blue-300">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Gemini Agentic Triage Analysis</span>
                  <span className="font-mono text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded">
                    {analysisSource}
                  </span>
                </div>
                <div className="font-mono text-emerald-400 font-bold">
                  Risk Level: {aiAnalysis.riskLevel}/100
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center bg-slate-950/70 p-2 rounded-lg">
                <div>
                  <div className="text-[10px] text-slate-400">Severity</div>
                  <div className="font-bold text-rose-400">{aiAnalysis.severity}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Urgency</div>
                  <div className="font-bold text-amber-400">{aiAnalysis.urgency}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Recommended Priority</div>
                  <div className="font-bold text-rose-500">{aiAnalysis.priorityScore}</div>
                </div>
              </div>

              <div>
                <strong className="text-slate-300">Triage Rationale: </strong>
                <span className="text-slate-300">{aiAnalysis.priorityRationale}</span>
              </div>

              <div>
                <strong className="text-slate-300">Required Resources Matrix: </strong>
                <div className="flex flex-wrap gap-2 mt-1.5 font-mono text-[11px]">
                  <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800 text-cyan-300">
                    Boats: {aiAnalysis.requiredResources.boats}
                  </span>
                  <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800 text-blue-300">
                    Rescue Teams: {aiAnalysis.requiredResources.rescueTeams}
                  </span>
                  <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800 text-rose-300">
                    Ambulances: {aiAnalysis.requiredResources.ambulances}
                  </span>
                  <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800 text-emerald-300">
                    Doctors: {aiAnalysis.requiredResources.doctors}
                  </span>
                  <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800 text-amber-300">
                    Food Kits: {aiAnalysis.requiredResources.foodKits}
                  </span>
                </div>
              </div>

              {aiAnalysis.secondaryRisks && aiAnalysis.secondaryRisks.length > 0 && (
                <div>
                  <strong className="text-rose-300">Identified Secondary Risks: </strong>
                  <ul className="list-disc list-inside text-rose-200/90 mt-1 space-y-0.5">
                    {aiAnalysis.secondaryRisks.map((risk, i) => (
                      <li key={i}>{risk}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Form
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleAnalyzeWithAI}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/30 transition-colors disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Agent Reasoning...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Analyze with AI</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Incident</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
