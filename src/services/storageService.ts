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
} from '../types/disaster';
import {
  INITIAL_INCIDENTS,
  INITIAL_RESOURCES,
  INITIAL_RESCUE_TEAMS,
  INITIAL_SHELTERS,
  INITIAL_HOSPITALS,
  INITIAL_ALERTS,
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_ACTIVITY_LOGS,
} from '../data/initialData';
import { INITIAL_AI_AGENTS } from '../agents/agentDefinitions';

const KEYS = {
  INCIDENTS: 'reliefverse_india_incidents_v3',
  RESOURCES: 'reliefverse_india_resources_v3',
  TEAMS: 'reliefverse_india_teams_v3',
  SHELTERS: 'reliefverse_india_shelters_v3',
  HOSPITALS: 'reliefverse_india_hospitals_v3',
  ALERTS: 'reliefverse_india_alerts_v3',
  DECISIONS: 'reliefverse_india_decisions_v3',
  LOGS: 'reliefverse_india_logs_v3',
  AGENTS: 'reliefverse_india_agents_v3',
};

function safeGet<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    if (!val) {
      safeSet(key, fallback);
      return fallback;
    }
    const parsed = JSON.parse(val) as T;
    // Extra validation for arrays to ensure they are non-empty
    if (Array.isArray(fallback) && Array.isArray(parsed) && parsed.length === 0 && (fallback as any[]).length > 0) {
      safeSet(key, fallback);
      return fallback;
    }
    return parsed;
  } catch (e) {
    console.error(`Error loading key ${key} from storage:`, e);
    return fallback;
  }
}

function safeSet<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving key ${key} to storage:`, e);
  }
}

export const StorageService = {
  getIncidents(): Incident[] {
    return safeGet<Incident[]>(KEYS.INCIDENTS, INITIAL_INCIDENTS);
  },
  saveIncidents(items: Incident[]): void {
    safeSet(KEYS.INCIDENTS, items);
  },

  getResources(): ResourceCategory[] {
    return safeGet<ResourceCategory[]>(KEYS.RESOURCES, INITIAL_RESOURCES);
  },
  saveResources(items: ResourceCategory[]): void {
    safeSet(KEYS.RESOURCES, items);
  },

  getRescueTeams(): RescueTeam[] {
    return safeGet<RescueTeam[]>(KEYS.TEAMS, INITIAL_RESCUE_TEAMS);
  },
  saveRescueTeams(items: RescueTeam[]): void {
    safeSet(KEYS.TEAMS, items);
  },

  getShelters(): Shelter[] {
    return safeGet<Shelter[]>(KEYS.SHELTERS, INITIAL_SHELTERS);
  },
  saveShelters(items: Shelter[]): void {
    safeSet(KEYS.SHELTERS, items);
  },

  getHospitals(): Hospital[] {
    return safeGet<Hospital[]>(KEYS.HOSPITALS, INITIAL_HOSPITALS);
  },
  saveHospitals(items: Hospital[]): void {
    safeSet(KEYS.HOSPITALS, items);
  },

  getAlerts(): EmergencyAlert[] {
    return safeGet<EmergencyAlert[]>(KEYS.ALERTS, INITIAL_ALERTS);
  },
  saveAlerts(items: EmergencyAlert[]): void {
    safeSet(KEYS.ALERTS, items);
  },

  getDecisions(): AIRecommendationDecision[] {
    return safeGet<AIRecommendationDecision[]>(KEYS.DECISIONS, INITIAL_AI_RECOMMENDATIONS);
  },
  saveDecisions(items: AIRecommendationDecision[]): void {
    safeSet(KEYS.DECISIONS, items);
  },

  getActivityLogs(): ActivityLogItem[] {
    return safeGet<ActivityLogItem[]>(KEYS.LOGS, INITIAL_ACTIVITY_LOGS);
  },
  saveActivityLogs(items: ActivityLogItem[]): void {
    safeSet(KEYS.LOGS, items);
  },

  getAgents(): AIAgent[] {
    return safeGet<AIAgent[]>(KEYS.AGENTS, INITIAL_AI_AGENTS);
  },
  saveAgents(items: AIAgent[]): void {
    safeSet(KEYS.AGENTS, items);
  },

  resetAll(): {
    incidents: Incident[];
    resources: ResourceCategory[];
    teams: RescueTeam[];
    shelters: Shelter[];
    hospitals: Hospital[];
    alerts: EmergencyAlert[];
    decisions: AIRecommendationDecision[];
    logs: ActivityLogItem[];
    agents: AIAgent[];
  } {
    safeSet(KEYS.INCIDENTS, INITIAL_INCIDENTS);
    safeSet(KEYS.RESOURCES, INITIAL_RESOURCES);
    safeSet(KEYS.TEAMS, INITIAL_RESCUE_TEAMS);
    safeSet(KEYS.SHELTERS, INITIAL_SHELTERS);
    safeSet(KEYS.HOSPITALS, INITIAL_HOSPITALS);
    safeSet(KEYS.ALERTS, INITIAL_ALERTS);
    safeSet(KEYS.DECISIONS, INITIAL_AI_RECOMMENDATIONS);
    safeSet(KEYS.LOGS, INITIAL_ACTIVITY_LOGS);
    safeSet(KEYS.AGENTS, INITIAL_AI_AGENTS);

    return {
      incidents: INITIAL_INCIDENTS,
      resources: INITIAL_RESOURCES,
      teams: INITIAL_RESCUE_TEAMS,
      shelters: INITIAL_SHELTERS,
      hospitals: INITIAL_HOSPITALS,
      alerts: INITIAL_ALERTS,
      decisions: INITIAL_AI_RECOMMENDATIONS,
      logs: INITIAL_ACTIVITY_LOGS,
      agents: INITIAL_AI_AGENTS,
    };
  },
};
