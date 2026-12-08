import React, { useState } from 'react';
import {
  EmergencyAlert,
  Incident,
  AlertChannel,
  SeverityLevel,
} from '../../types/disaster';
import {
  Radio,
  Sparkles,
  Send,
  MessageSquare,
  Volume2,
  Share2,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Users,
} from 'lucide-react';
import { generateEmergencyAlertAI } from '../../services/geminiService';

interface AlertsViewProps {
  alerts: EmergencyAlert[];
  incidents: Incident[];
  onBroadcastAlert: (alertId: string) => void;
  onCreateAlert: (newAlert: EmergencyAlert) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  incidents,
  onBroadcastAlert,
  onCreateAlert,
}) => {
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(
    incidents[0]?.id || ''
  );
  const [alertType, setAlertType] = useState<'CITIZEN_WARNING' | 'RESCUE_TEAM_UPDATE' | 'HOSPITAL_ALERT' | 'GOV_BRIEFING'>('CITIZEN_WARNING');
  const [customInstructions, setCustomInstructions] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // New generated draft alert state
  const [draftAlert, setDraftAlert] = useState<{
    title: string;
    severity: SeverityLevel;
    targetAudience: string;
    smsMessage: string;
    broadcastMessage: string;
    recommendedActions: string[];
    channels: AlertChannel[];
  } | null>(null);

  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId);

  const handleGenerateAlert = async () => {
    if (!selectedIncident) return;
    setIsGenerating(true);

    try {
      const result = await generateEmergencyAlertAI(
        selectedIncident,
        alertType,
        customInstructions
      );

      const a = result.alert;
      setDraftAlert({
        title: a.title || `EMERGENCY ALERT: ${selectedIncident.type.toUpperCase()}`,
        severity: (a.severity as SeverityLevel) || 'CRITICAL',
        targetAudience: a.targetAudience || `Residents within 3km of ${selectedIncident.location}`,
        smsMessage: a.smsMessage || 'RELIEFVERSE: Immediate evacuation directive in effect.',
        broadcastMessage: a.broadcastMessage || 'Attention: Emergency evacuation bulletin.',
        recommendedActions: a.recommendedActions || ['Evacuate to elevated ground', 'Follow police directives'],
        channels: ['SMS', 'Broadcast', 'Radio'],
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApproveAndBroadcastDraft = () => {
    if (!draftAlert) return;

    const newAlertItem: EmergencyAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      incidentId: selectedIncidentId,
      title: draftAlert.title,
      severity: draftAlert.severity,
      targetAudience: draftAlert.targetAudience,
      channels: draftAlert.channels,
      smsMessage: draftAlert.smsMessage,
      broadcastMessage: draftAlert.broadcastMessage,
      recommendedActions: draftAlert.recommendedActions,
      status: 'BROADCASTED',
      createdAt: new Date().toISOString(),
      broadcastAt: new Date().toISOString(),
    };

    onCreateAlert(newAlertItem);
    setDraftAlert(null);
  };

  const getSeverityBadge = (s: SeverityLevel) => {
    switch (s) {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Alert & Emergency Communications Center</span>
            <span className="text-xs font-mono bg-purple-500/10 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded">
              Cell Broadcast & EAS Multi-Channel
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Synthesize localized citizen advisories, multi-frequency broadcast bulletins, and first-responder tactical notices.
          </p>
        </div>
      </div>

      {/* Generator Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl text-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-800 font-bold text-slate-200">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>AI Emergency Alert Generator (Alert & Communication Agent)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-400 font-semibold mb-1">
              Select Trigger Incident:
            </label>
            <select
              value={selectedIncidentId}
              onChange={(e) => setSelectedIncidentId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
            >
              {incidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.id}: {inc.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">
              Alert Target Category:
            </label>
            <select
              value={alertType}
              onChange={(e) => setAlertType(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
            >
              <option value="CITIZEN_WARNING">Citizen Evacuation Warning</option>
              <option value="RESCUE_TEAM_UPDATE">Field Rescue Squad Tactical Update</option>
              <option value="HOSPITAL_ALERT">Hospital Trauma Surge Pre-Alert</option>
              <option value="GOV_BRIEFING">Civil Defense Government Briefing</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">
              Custom Operator Directives (Optional):
            </label>
            <input
              type="text"
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g. Emphasize avoid bridge #4, water rising quickly"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleGenerateAlert}
            disabled={isGenerating || !selectedIncident}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition-colors shadow-md shadow-blue-600/30"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Telemetry Alert...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate Multi-Channel Alert</span>
              </>
            )}
          </button>
        </div>

        {/* Draft Alert Preview Box */}
        {draftAlert && (
          <div className="bg-slate-950 border border-amber-500/50 rounded-xl p-4 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-mono text-amber-400 font-bold">DRAFT READY</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityBadge(draftAlert.severity)}`}>
                  {draftAlert.severity}
                </span>
              </div>
              <div className="text-slate-400 text-[11px]">
                Target: <strong className="text-slate-200">{draftAlert.targetAudience}</strong>
              </div>
            </div>

            <h4 className="font-bold text-slate-100 text-sm">{draftAlert.title}</h4>

            {/* Channels Previews */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* SMS / WEA */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-blue-400 font-bold text-[11px]">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>SMS Cell Broadcast (Wireless Emergency Alert)</span>
                </div>
                <p className="text-slate-200 font-mono text-[11px] bg-slate-950 p-2 rounded">
                  {draftAlert.smsMessage}
                </p>
              </div>

              {/* EAS Radio / TV Broadcast */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-purple-400 font-bold text-[11px]">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Emergency Alert System (Radio & Audio Megaphone)</span>
                </div>
                <p className="text-slate-200 text-[11px] bg-slate-950 p-2 rounded">
                  {draftAlert.broadcastMessage}
                </p>
              </div>
            </div>

            {/* Actions list */}
            <div>
              <span className="font-semibold text-slate-300">Prescribed Citizen Actions:</span>
              <ul className="list-disc list-inside text-slate-300 mt-1 space-y-0.5">
                {draftAlert.recommendedActions.map((act, i) => (
                  <li key={i}>{act}</li>
                ))}
              </ul>
            </div>

            {/* Approval Footer */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setDraftAlert(null)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs font-semibold"
              >
                Discard
              </button>
              <button
                onClick={handleApproveAndBroadcastDraft}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs shadow-md shadow-emerald-900/30 transition-colors"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Approve & Broadcast to All Channels</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Broadcasted Alerts History */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl text-xs space-y-3">
        <h3 className="font-bold text-slate-200 text-sm flex items-center justify-between">
          <span>Active Broadcast Log</span>
          <span className="text-slate-400 font-mono text-xs">{alerts.length} Broadcasted</span>
        </h3>

        <div className="space-y-3">
          {alerts.map((al) => (
            <div
              key={al.id}
              className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-2"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-amber-400 font-bold">{al.id}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityBadge(al.severity)}`}>
                      {al.severity}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.2 rounded border border-emerald-500/20">
                      STATUS: {al.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-100 text-sm mt-1">{al.title}</h4>
                </div>

                <div className="text-[10px] font-mono text-slate-400">
                  {al.broadcastAt ? new Date(al.broadcastAt).toLocaleTimeString() : 'Queue'}
                </div>
              </div>

              <p className="text-slate-300 text-xs leading-relaxed">
                {al.broadcastMessage}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900 text-[11px] text-slate-400">
                <div>Target: <span className="text-slate-200">{al.targetAudience}</span></div>
                <div className="flex items-center gap-1">
                  <span>Dispatched Channels:</span>
                  {al.channels.map((ch, idx) => (
                    <span key={idx} className="bg-slate-900 text-cyan-300 px-1.5 py-0.5 rounded text-[10px] border border-slate-800">
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
