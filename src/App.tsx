import React, { useState } from 'react';
import {
  Incident,
  ResourceCategory,
  RescueTeam,
  Shelter,
  Hospital,
  EmergencyAlert,
  AIRecommendationDecision,
  ActivityLogItem,
  AIAgent,
} from './types/disaster';
import { StorageService } from './services/storageService';
import { Header } from './components/common/Header';
import { Sidebar, NavigationTab } from './components/common/Sidebar';
import { CommandDashboard } from './components/dashboard/CommandDashboard';
import { IncidentTable } from './components/incidents/IncidentTable';
import { AddIncidentModal } from './components/incidents/AddIncidentModal';
import { IncidentDetailModal } from './components/incidents/IncidentDetailModal';
import { AgentCenterView } from './components/agents/AgentCenterView';
import { ResourceAllocationView } from './components/resources/ResourceAllocationView';
import { RescueCoordinationView } from './components/rescue/RescueCoordinationView';
import { FacilitiesView } from './components/facilities/FacilitiesView';
import { AlertsView } from './components/alerts/AlertsView';
import { DisasterMap } from './components/map/DisasterMap';
import { AnalyticsReportsView } from './components/analytics/AnalyticsReportsView';
import { SettingsView } from './components/settings/SettingsView';
import { HumanApprovalModal } from './components/common/HumanApprovalModal';
import { CopilotDrawer } from './components/common/CopilotDrawer';

export default function App() {
  // Application Data States
  const [incidents, setIncidents] = useState<Incident[]>(() =>
    StorageService.getIncidents()
  );
  const [resources, setResources] = useState<ResourceCategory[]>(() =>
    StorageService.getResources()
  );
  const [rescueTeams, setRescueTeams] = useState<RescueTeam[]>(() =>
    StorageService.getRescueTeams()
  );
  const [shelters, setShelters] = useState<Shelter[]>(() =>
    StorageService.getShelters()
  );
  const [hospitals, setHospitals] = useState<Hospital[]>(() =>
    StorageService.getHospitals()
  );
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(() =>
    StorageService.getAlerts()
  );
  const [decisions, setDecisions] = useState<AIRecommendationDecision[]>(() =>
    StorageService.getDecisions()
  );
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>(() =>
    StorageService.getActivityLogs()
  );
  const [agents, setAgents] = useState<AIAgent[]>(() =>
    StorageService.getAgents()
  );

  // Navigation and Modal States
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isAddIncidentOpen, setIsAddIncidentOpen] = useState(false);
  const [addIncidentCoords, setAddIncidentCoords] = useState<
    { lat: number; lng: number } | undefined
  >(undefined);
  const [activeDecisionModal, setActiveDecisionModal] =
    useState<AIRecommendationDecision | null>(null);
  const [selectedIncidentDetail, setSelectedIncidentDetail] =
    useState<Incident | null>(null);

  // Helper to add activity log
  const logAction = (
    type: ActivityLogItem['type'],
    source: string,
    message: string,
    operator: string = 'Commander R. Vance'
  ) => {
    const newLog: ActivityLogItem = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      type,
      source,
      message,
      operator,
    };
    const updated = [newLog, ...activityLogs].slice(0, 50);
    setActivityLogs(updated);
    StorageService.saveActivityLogs(updated);
  };

  // Add Incident handler
  const handleSaveIncident = (newIncident: Incident) => {
    const updatedIncidents = [newIncident, ...incidents];
    setIncidents(updatedIncidents);
    StorageService.saveIncidents(updatedIncidents);

    logAction(
      'INCIDENT_CREATED',
      'Disaster Detection Agent',
      `New incident reported: ${newIncident.title} (${newIncident.priority} Priority, ${newIncident.location})`
    );

    // Queue an AI Recommendation Decision for this incident
    const newDecision: AIRecommendationDecision = {
      id: `DEC-${Date.now().toString().slice(-4)}`,
      incidentId: newIncident.id,
      title: `Tactical Deployment: ${newIncident.title}`,
      summary: `Deploy forward emergency response squads and allocate ${newIncident.requiredResources.boats} boats & ${newIncident.requiredResources.ambulances} ambulances.`,
      reason: newIncident.priorityRationale,
      confidence: 94,
      potentialRisk:
        'Rapid water rise may compromise secondary road egress within 45 minutes.',
      status: 'PENDING',
      timestamp: 'Just now',
      payload: {
        incidentId: newIncident.id,
        resources: newIncident.requiredResources,
      },
    };

    const updatedDecisions = [newDecision, ...decisions];
    setDecisions(updatedDecisions);
    StorageService.saveDecisions(updatedDecisions);
  };

  // Human Approval Handlers
  const handleApproveDecision = (decisionId: string, notes?: string) => {
    const targetDecision = decisions.find((d) => d.id === decisionId);
    if (!targetDecision) return;

    const updatedDecisions = decisions.map((d) =>
      d.id === decisionId
        ? {
            ...d,
            status: 'APPROVED' as const,
            commanderNotes: notes,
            resolvedAt: new Date().toISOString(),
          }
        : d
    );
    setDecisions(updatedDecisions);
    StorageService.saveDecisions(updatedDecisions);

    // If decision had an incident, update status to DISPATCHED
    if (targetDecision.incidentId) {
      const updatedIncidents = incidents.map((i) =>
        i.id === targetDecision.incidentId
          ? { ...i, status: 'DISPATCHED' as const }
          : i
      );
      setIncidents(updatedIncidents);
      StorageService.saveIncidents(updatedIncidents);
    }

    logAction(
      'HUMAN_APPROVAL',
      'Incident Command Gate',
      `Commander approved decision ${decisionId}: ${targetDecision.title}. Directives logged: "${notes || 'Approved'}"`
    );
  };

  const handleModifyDecision = (
    decisionId: string,
    modifiedPayload: any,
    notes: string
  ) => {
    const targetDecision = decisions.find((d) => d.id === decisionId);
    if (!targetDecision) return;

    const updatedDecisions = decisions.map((d) =>
      d.id === decisionId
        ? {
            ...d,
            status: 'MODIFIED' as const,
            payload: modifiedPayload,
            commanderNotes: notes,
            resolvedAt: new Date().toISOString(),
          }
        : d
    );
    setDecisions(updatedDecisions);
    StorageService.saveDecisions(updatedDecisions);

    logAction(
      'DECISION_MODIFIED',
      'Incident Command Gate',
      `Commander modified parameters for ${decisionId}. Reason: ${notes}`
    );
  };

  const handleRejectDecision = (decisionId: string, reason: string) => {
    const targetDecision = decisions.find((d) => d.id === decisionId);
    if (!targetDecision) return;

    const updatedDecisions = decisions.map((d) =>
      d.id === decisionId
        ? {
            ...d,
            status: 'REJECTED' as const,
            commanderNotes: reason,
            resolvedAt: new Date().toISOString(),
          }
        : d
    );
    setDecisions(updatedDecisions);
    StorageService.saveDecisions(updatedDecisions);

    logAction(
      'DECISION_REJECTED',
      'Incident Command Gate',
      `Commander REJECTED AI recommendation ${decisionId}. Operational rationale: ${reason}`
    );
  };

  // Rescue Team Assignment
  const handleAssignTeam = (teamId: string, incidentId: string) => {
    const team = rescueTeams.find((t) => t.id === teamId);
    const incident = incidents.find((i) => i.id === incidentId);
    if (!team || !incident) return;

    const updatedTeams = rescueTeams.map((t) =>
      t.id === teamId
        ? {
            ...t,
            availability: 'ASSIGNED' as const,
            currentIncidentId: incidentId,
            currentAssignment: `Dispatched to ${incident.title}`,
            etaMinutes: 15,
          }
        : t
    );
    setRescueTeams(updatedTeams);
    StorageService.saveRescueTeams(updatedTeams);

    // Update incident assigned teams
    const updatedIncidents = incidents.map((i) =>
      i.id === incidentId
        ? {
            ...i,
            assignedTeamIds: Array.from(new Set([...i.assignedTeamIds, teamId])),
            status: i.status === 'NEW' || i.status === 'ANALYZED' ? 'DISPATCHED' : i.status,
          }
        : i
    );
    setIncidents(updatedIncidents);
    StorageService.saveIncidents(updatedIncidents);

    logAction(
      'TEAM_DISPATCHED',
      'Rescue Coordination Agent',
      `Team ${team.name} (${team.id}) assigned to ${incident.title} (ETA: 15m)`
    );
  };

  // Update Team Status
  const handleUpdateTeamStatus = (teamId: string, newStatus: any) => {
    const updatedTeams = rescueTeams.map((t) =>
      t.id === teamId
        ? {
            ...t,
            availability: newStatus,
            etaMinutes: newStatus === 'ON_SITE' ? 0 : t.etaMinutes,
          }
        : t
    );
    setRescueTeams(updatedTeams);
    StorageService.saveRescueTeams(updatedTeams);

    logAction(
      'TEAM_STATUS_UPDATE',
      'Rescue Coordination Agent',
      `Squad ${teamId} telemetry status updated to ${newStatus}`
    );
  };

  // Trigger Allocation Recommendation from Resource View
  const handleTriggerAllocationRecommendation = (
    incident: Incident,
    customAlloc: any
  ) => {
    const newDecision: AIRecommendationDecision = {
      id: `DEC-ALLOC-${Date.now().toString().slice(-4)}`,
      incidentId: incident.id,
      title: `Logistical Allocation: ${incident.title}`,
      summary: `Allocate ${customAlloc.boats} Inflatable Boats, ${customAlloc.rescueTeams} Rescue Squads, and ${customAlloc.ambulances} Ambulances to ${incident.location}.`,
      reason: `Optimized against central stockpile reserves while retaining 20% emergency buffer.`,
      confidence: 96,
      potentialRisk:
        'Reduces regional depot inflatable craft reserves to 3 units.',
      status: 'PENDING',
      timestamp: 'Just now',
      payload: {
        incidentId: incident.id,
        resources: customAlloc,
      },
    };

    const updated = [newDecision, ...decisions];
    setDecisions(updated);
    StorageService.saveDecisions(updated);
    setActiveDecisionModal(newDecision);
  };

  // Broadcast Alert Handler
  const handleBroadcastAlert = (alertId: string) => {
    const updated = alerts.map((a) =>
      a.id === alertId
        ? {
            ...a,
            status: 'BROADCASTED' as const,
            broadcastAt: new Date().toISOString(),
          }
        : a
    );
    setAlerts(updated);
    StorageService.saveAlerts(updated);

    logAction(
      'ALERT_BROADCAST',
      'Alert & Communication Agent',
      `Emergency Bulletin ${alertId} broadcasted to all citizen & first-responder channels`
    );
  };

  // Create new alert
  const handleCreateAlert = (newAlert: EmergencyAlert) => {
    const updated = [newAlert, ...alerts];
    setAlerts(updated);
    StorageService.saveAlerts(updated);

    logAction(
      'ALERT_BROADCAST',
      'Alert & Communication Agent',
      `Emergency Alert ${newAlert.id} pushed across EAS, WEA & Radio networks`
    );
  };

  // Reset Demo Data
  const handleResetDemoData = () => {
    const freshData = StorageService.resetAll();
    setIncidents(freshData.incidents);
    setResources(freshData.resources);
    setRescueTeams(freshData.teams);
    setShelters(freshData.shelters);
    setHospitals(freshData.hospitals);
    setAlerts(freshData.alerts);
    setDecisions(freshData.decisions);
    setActivityLogs(freshData.logs);
    setAgents(freshData.agents);

    logAction(
      'SYSTEM_RESET',
      'ReliefVerse Simulator',
      'Tactical command telemetry re-seeded to initial benchmark scenario.'
    );
  };

  const criticalIncidentsCount = incidents.filter(
    (i) => i.priority === 'CRITICAL' && i.status !== 'RESOLVED'
  ).length;
  const pendingDecisionsCount = decisions.filter(
    (d) => d.status === 'PENDING'
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* 1. Command Center Global Header */}
      <Header
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onTriggerDemoScenario={handleResetDemoData}
        pendingDecisions={decisions.filter((d) => d.status === 'PENDING')}
        alerts={alerts}
        onOpenDecisionModal={(dec) => setActiveDecisionModal(dec)}
      />

      {/* 2. Main Layout with Sidebar and Content View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onTabChange={(tab) => setCurrentTab(tab)}
          criticalIncidentsCount={criticalIncidentsCount}
          pendingDecisionsCount={pendingDecisionsCount}
        />

        {/* Dynamic Center Stage */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {/* Dashboard Tab */}
          {currentTab === 'dashboard' && (
            <CommandDashboard
              incidents={incidents}
              resources={resources}
              rescueTeams={rescueTeams}
              shelters={shelters}
              hospitals={hospitals}
              decisions={decisions}
              activityLogs={activityLogs}
              onNavigateToTab={(tab) => setCurrentTab(tab)}
              onSelectIncident={(inc) => setSelectedIncidentDetail(inc)}
              onOpenDecisionModal={(dec) => setActiveDecisionModal(dec)}
              onOpenAddModalWithCoords={(lat, lng) => {
                setAddIncidentCoords({ lat, lng });
                setIsAddIncidentOpen(true);
              }}
            />
          )}

          {/* Live Incidents Tab */}
          {currentTab === 'incidents' && (
            <IncidentTable
              incidents={incidents}
              onOpenAddModal={() => {
                setAddIncidentCoords(undefined);
                setIsAddIncidentOpen(true);
              }}
              onSelectIncident={(inc) => setSelectedIncidentDetail(inc)}
              onDispatchAction={(inc) => {
                setCurrentTab('rescue');
              }}
            />
          )}

          {/* AI Multi-Agent System Tab */}
          {currentTab === 'agents' && <AgentCenterView agents={agents} />}

          {/* Resource Allocation Tab */}
          {currentTab === 'resources' && (
            <ResourceAllocationView
              resources={resources}
              incidents={incidents}
              onTriggerAllocationRecommendation={
                handleTriggerAllocationRecommendation
              }
              onOpenDecisionModal={(dec) => setActiveDecisionModal(dec)}
            />
          )}

          {/* Rescue Coordination Tab */}
          {currentTab === 'rescue' && (
            <RescueCoordinationView
              rescueTeams={rescueTeams}
              incidents={incidents}
              onAssignTeam={handleAssignTeam}
              onUpdateTeamStatus={handleUpdateTeamStatus}
            />
          )}

          {/* Shelters & Hospitals Tab */}
          {currentTab === 'shelters' && (
            <FacilitiesView shelters={shelters} hospitals={hospitals} />
          )}

          {/* Alerts & Notifications Tab */}
          {currentTab === 'alerts' && (
            <AlertsView
              alerts={alerts}
              incidents={incidents}
              onBroadcastAlert={handleBroadcastAlert}
              onCreateAlert={handleCreateAlert}
            />
          )}

          {/* Full Screen Disaster Map Tab */}
          {currentTab === 'map' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🇮🇳</span>
                    <h2 className="text-lg font-bold text-white">
                      Pan-India Tactical Disaster Command Map
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Live geospatial tracking of disaster incidents, NDRF/SDRF rescue squadrons, relief shelters, and tertiary trauma hospitals across India.
                  </p>
                </div>

                {/* Quick National Statistics */}
                <div className="flex items-center gap-2 text-xs font-mono">
                  <div className="bg-slate-950 px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                    <span>Incidents: <strong className="text-white">{incidents.length}</strong></span>
                  </div>
                  <div className="bg-slate-950 px-2.5 py-1.5 rounded-lg border border-blue-500/30 text-blue-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    <span>NDRF Units: <strong className="text-white">{rescueTeams.length}</strong></span>
                  </div>
                  <div className="bg-slate-950 px-2.5 py-1.5 rounded-lg border border-emerald-500/30 text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Shelters: <strong className="text-white">{shelters.length}</strong></span>
                  </div>
                  <div className="bg-slate-950 px-2.5 py-1.5 rounded-lg border border-cyan-500/30 text-cyan-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                    <span>ICU Beds: <strong className="text-white">{hospitals.reduce((acc, h) => acc + h.icuAvailable, 0)}</strong></span>
                  </div>
                </div>
              </div>

              <DisasterMap
                incidents={incidents}
                rescueTeams={rescueTeams}
                shelters={shelters}
                hospitals={hospitals}
                onSelectIncident={(inc) => setSelectedIncidentDetail(inc)}
                onOpenAddIncidentWithCoords={(lat, lng) => {
                  setAddIncidentCoords({ lat, lng });
                  setIsAddIncidentOpen(true);
                }}
              />
            </div>
          )}

          {/* Reports & Analytics Tab */}
          {currentTab === 'reports' && (
            <AnalyticsReportsView
              incidents={incidents}
              resources={resources}
              decisions={decisions}
              rescueTeams={rescueTeams}
            />
          )}

          {/* Settings & Architecture Tab */}
          {currentTab === 'settings' && (
            <SettingsView onResetDemoData={handleResetDemoData} />
          )}
        </main>
      </div>

      {/* 3. Global Floating Modals & Drawers */}

      {/* AI Copilot Drawer */}
      <CopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        incidents={incidents}
        rescueTeams={rescueTeams}
        shelters={shelters}
        hospitals={hospitals}
        onOpenApprovalQueue={() => {
          const firstPending = decisions.find((d) => d.status === 'PENDING');
          if (firstPending) {
            setActiveDecisionModal(firstPending);
          } else {
            setCurrentTab('resources');
          }
        }}
      />

      {/* Add Incident Modal */}
      <AddIncidentModal
        isOpen={isAddIncidentOpen}
        onClose={() => {
          setIsAddIncidentOpen(false);
          setAddIncidentCoords(undefined);
        }}
        onSaveIncident={handleSaveIncident}
        initialCoords={addIncidentCoords}
      />

      {/* Incident Detail Modal */}
      <IncidentDetailModal
        incident={selectedIncidentDetail}
        assignedTeams={rescueTeams.filter((t) =>
          selectedIncidentDetail?.assignedTeamIds.includes(t.id)
        )}
        onClose={() => setSelectedIncidentDetail(null)}
        onDispatchTeamClick={(inc) => {
          setSelectedIncidentDetail(null);
          setCurrentTab('rescue');
        }}
      />

      {/* Human-in-the-Loop Safety Approval Modal */}
      <HumanApprovalModal
        decision={activeDecisionModal}
        onClose={() => setActiveDecisionModal(null)}
        onApprove={handleApproveDecision}
        onModify={handleModifyDecision}
        onReject={handleRejectDecision}
      />
    </div>
  );
}
