export type DisasterType =
  | 'Flood'
  | 'Earthquake'
  | 'Cyclone'
  | 'Landslide'
  | 'Fire'
  | 'Industrial Accident'
  | 'Other';

export type PriorityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type UrgencyLevel = 'IMMEDIATE' | 'HIGH' | 'MODERATE' | 'LOW';
export type IncidentStatus = 'NEW' | 'ANALYZED' | 'DISPATCHED' | 'IN_PROGRESS' | 'RESOLVED';
export type DamageLevel = 'Minor' | 'Moderate' | 'Severe' | 'Catastrophic';

export interface RequiredResources {
  boats: number;
  rescueTeams: number;
  ambulances: number;
  doctors: number;
  nurses: number;
  foodKits: number;
  waterLiters: number;
  medicalKits: number;
  drones: number;
  shelterTents: number;
}

export interface Incident {
  id: string;
  type: DisasterType;
  title: string;
  location: string;
  latitude: number;
  longitude: number;
  affectedPeople: number;
  injuredPeople: number;
  missingPeople: number;
  damageLevel: DamageLevel;
  weather: string;
  availableResources: string;
  notes: string;
  severity: SeverityLevel;
  urgency: UrgencyLevel;
  riskLevel: number; // 0 - 100
  priority: PriorityLevel;
  priorityRationale: string;
  status: IncidentStatus;
  requiredResources: RequiredResources;
  allocatedResources?: Partial<RequiredResources>;
  assignedTeamIds: string[];
  createdAt: string;
  updatedAt: string;
  aiRecommendation?: string;
  secondaryRisks?: string[];
  recommendedActions?: string[];
}

export interface AgentLog {
  id: string;
  timestamp: string;
  message: string;
  severity: 'info' | 'warning' | 'alert' | 'success';
}

export interface AIAgent {
  id: string;
  name: string;
  code: string;
  role: string;
  status: 'ACTIVE' | 'PROCESSING' | 'STANDBY' | 'IDLE';
  description: string;
  lastAction: string;
  tasksCompleted: number;
  iconName: string;
  systemDirective: string;
  recentLogs: AgentLog[];
}

export interface ResourceCategory {
  id: string;
  name: string;
  category: 'medical' | 'logistics' | 'rescue' | 'supplies';
  total: number;
  available: number;
  allocated: number;
  required: number;
  unit: string;
  icon: string;
}

export type TeamSpecialization =
  | 'Flood Rescue'
  | 'Medical Triage'
  | 'Fire & Hazmat'
  | 'Search & Rescue'
  | 'Logistics & Supply';

export type TeamAvailability =
  | 'AVAILABLE'
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'ON_SITE'
  | 'COMPLETED';

export interface RescueTeam {
  id: string;
  name: string;
  membersCount: number;
  specialization: TeamSpecialization;
  currentLocation: string;
  latitude: number;
  longitude: number;
  availability: TeamAvailability;
  currentAssignment?: string;
  currentIncidentId?: string;
  etaMinutes?: number;
  equipment: string[];
  commanderName: string;
  contactFreq: string;
}

export interface Shelter {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  capacity: number;
  occupied: number;
  available?: number;
  status: 'OPEN' | 'NORMAL' | 'NEAR_CAPACITY' | 'FULL' | 'STANDBY';
  foodDaysLeft: number;
  waterDaysLeft: number;
  contactPhone: string;
  medicalUnitOnSite?: boolean;
  medicalSupportAvailable?: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  bedsTotal: number;
  bedsAvailable: number;
  icuTotal: number;
  icuAvailable: number;
  doctorsAvailable: number;
  emergencyStatus: 'NORMAL' | 'ELEVATED' | 'CRITICAL_SURGE' | 'SURGE';
  traumaLevel: string;
  ambulancesStationed: number;
  distanceKm?: number;
  emergencyContact?: string;
}

export type AlertType =
  | 'Public Warning'
  | 'Rescue Team Alert'
  | 'Hospital Alert'
  | 'Government Alert'
  | 'NGO Alert'
  | 'Volunteer Alert';

export type AlertChannel = string;

export interface EmergencyAlert {
  id: string;
  title: string;
  type?: AlertType | string;
  severity: SeverityLevel;
  targetAudience: string;
  smsMessage: string;
  broadcastMessage: string;
  recommendedActions: string[];
  channels: string[];
  status: 'DRAFT' | 'APPROVED' | 'BROADCASTED';
  incidentId?: string;
  createdAt: string;
  broadcastAt?: string;
  broadcastedAt?: string;
}

export interface AIRecommendationDecision {
  id: string;
  title: string;
  type?: 'DISPATCH' | 'RESOURCE_ALLOCATION' | 'EVACUATION' | 'HOSPITAL_TRIAGE' | string;
  summary: string;
  reason: string;
  confidence: number; // e.g. 94%
  potentialRisk: string;
  incidentId?: string;
  payload: any;
  status: 'PENDING' | 'APPROVED' | 'MODIFIED' | 'REJECTED';
  commanderNotes?: string;
  createdAt?: string;
  timestamp?: string;
  decidedAt?: string;
  resolvedAt?: string;
}

export type WorkflowStep =
  | 'DETECT'
  | 'ANALYZE'
  | 'PRIORITIZE'
  | 'ALLOCATE'
  | 'COORDINATE'
  | 'APPROVAL'
  | 'RESPOND'
  | 'MONITOR';

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  timeDisplay?: string;
  agentName?: string;
  eventType?: WorkflowStep | string;
  title?: string;
  description?: string;
  severity?: 'info' | 'warning' | 'critical' | 'success';
  incidentId?: string;
  type?: string;
  source?: string;
  message?: string;
  operator?: string;
}

export interface CommandStats {
  activeDisastersCount: number;
  criticalIncidentsCount: number;
  rescueTeamsAvailable: number;
  totalRescueTeams: number;
  medicalBedsAvailable: number;
  shelterCapacityTotal: number;
  shelterCapacityOccupied: number;
  pendingDecisionsCount: number;
}
