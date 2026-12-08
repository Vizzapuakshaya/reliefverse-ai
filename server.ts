import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize GoogleGenAI SDK server-side
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OPERATIONAL',
    geminiConfigured: !!apiKey,
    timestamp: new Date().toISOString(),
  });
});

// Endpoint 1: Analyze Incident with Gemini
app.post('/api/gemini/analyze-incident', async (req, res) => {
  try {
    const incidentData = req.body;
    if (!incidentData || !incidentData.type || !incidentData.location) {
      return res.status(400).json({ error: 'Missing required incident fields (type, location)' });
    }

    if (!ai) {
      // Smart fallback with high-fidelity agentic analysis if API key is not yet set
      const fallbackAnalysis = generateFallbackIncidentAnalysis(incidentData);
      return res.json({ analysis: fallbackAnalysis, source: 'simulated-engine' });
    }

    const prompt = `You are the Situation Analysis Agent and Emergency Prioritization Agent of ReliefVerse AI, an advanced Disaster Command Center.
Analyze this disaster incident thoroughly:
Incident Details:
- Type: ${incidentData.type}
- Location: ${incidentData.location} (Lat: ${incidentData.latitude}, Lng: ${incidentData.longitude})
- People Affected: ${incidentData.affectedPeople || 'Unknown'}
- People Injured: ${incidentData.injuredPeople || 'Unknown'}
- People Missing: ${incidentData.missingPeople || 'Unknown'}
- Infrastructure Damage Level: ${incidentData.damageLevel || 'Moderate'}
- Current Weather: ${incidentData.weather || 'Severe'}
- Available Local Resources: ${incidentData.availableResources || 'None reported'}
- Additional Field Notes: ${incidentData.notes || 'None'}

Provide an authoritative, structured disaster response analysis in JSON format:
{
  "severity": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
  "urgency": "IMMEDIATE" | "HIGH" | "MODERATE" | "LOW",
  "riskLevel": number (1 to 100),
  "estimatedAffected": number,
  "priorityScore": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
  "priorityRationale": "string explaining why this priority was assigned based on triage formula",
  "requiredResources": {
    "boats": number,
    "rescueTeams": number,
    "ambulances": number,
    "doctors": number,
    "nurses": number,
    "foodKits": number,
    "waterLiters": number,
    "medicalKits": number,
    "drones": number,
    "shelterTents": number
  },
  "recommendedActions": ["action 1", "action 2", "action 3", "action 4"],
  "secondaryRisks": ["secondary risk 1", "secondary risk 2", "secondary risk 3"],
  "humanApprovalRequired": true,
  "humanReviewNotice": "Explanation of critical operational decision needing Incident Commander sign-off"
}
Output only valid JSON without markdown wrapping.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      // Clean up in case of markdown formatting
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleanJson);
    }

    res.json({ analysis: parsed, source: 'gemini-3.8-flash' });
  } catch (error: any) {
    console.error('Error in /api/gemini/analyze-incident:', error);
    // Graceful fallback on API rate limit or error
    const fallback = generateFallbackIncidentAnalysis(req.body);
    res.json({
      analysis: fallback,
      source: 'simulated-engine',
      warning: error?.message || 'External AI service unavailable, using autonomous offline agent.',
    });
  }
});

// Endpoint 2: AI Copilot Chat
app.post('/api/gemini/copilot', async (req, res) => {
  try {
    const { question, systemContext } = req.body;
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    if (!ai) {
      const fallbackReply = generateFallbackCopilotReply(question, systemContext);
      return res.json({ reply: fallbackReply, source: 'simulated-engine' });
    }

    const contextStr = systemContext ? JSON.stringify(systemContext, null, 2) : 'Active Emergency Command Center Context';
    const prompt = `You are ReliefVerse AI Copilot, the Central Coordinator Agent in an active Disaster Operations Center.
You communicate with incident commanders, rescue coordinators, and field supervisors with high technical precision, urgency, and operational clarity.

Current Live Command Center Status Context:
${contextStr}

User Query: "${question}"

Provide a tactical, structured response:
1. Direct Situation Assessment & Actionable Directives
2. Resource or Team Matching Recommendations (if applicable)
3. Immediate Secondary Risk Mitigation
4. Protocol Reminder: Explicitly note that any dispatch or critical resource deployment must undergo Human-in-the-Loop approval.

Format with clear headers and bullet points.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    res.json({ reply: response.text, source: 'gemini-3.8-flash' });
  } catch (error: any) {
    console.error('Error in /api/gemini/copilot:', error);
    const fallbackReply = generateFallbackCopilotReply(req.body?.question || '', req.body?.systemContext);
    res.json({
      reply: fallbackReply,
      source: 'simulated-engine',
      warning: error?.message || 'External AI service error.',
    });
  }
});

// Endpoint 3: Emergency Alert Generation
app.post('/api/gemini/generate-alert', async (req, res) => {
  try {
    const { incidentContext, alertType, customInstructions } = req.body;

    if (!ai) {
      const fallbackAlert = generateFallbackAlert(incidentContext, alertType, customInstructions);
      return res.json({ alert: fallbackAlert, source: 'simulated-engine' });
    }

    const prompt = `You are the Alert & Communication Agent of ReliefVerse AI.
Create a broadcast-ready emergency alert for the following incident:
- Context: ${JSON.stringify(incidentContext || {})}
- Alert Channel/Type: ${alertType || 'Public Warning'}
- Directives/Notes: ${customInstructions || 'Immediate safety protocols'}

Output only valid JSON:
{
  "title": "Short urgent title (e.g. FLASH FLOOD EMERGENCY: IMMEDIATE EVACUATION ORDER)",
  "severity": "CRITICAL" | "HIGH" | "MEDIUM",
  "targetAudience": "string (e.g. Residents of Riverfront Sector 4, Sector 7)",
  "smsMessage": "Concise text message under 160 characters for cell broadcast / SMS",
  "broadcastMessage": "Full radio/PA/EAS announcement script with specific instructions",
  "recommendedActions": ["Move to high ground", "Avoid designated flood paths", "Tune to Emergency Radio 94.5 FM"],
  "channels": ["Cell Broadcast (WEA)", "Public Radio (EAS)", "First Responder Radio", "Digital Signage"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({ alert: parsed, source: 'gemini-3.8-flash' });
  } catch (error: any) {
    console.error('Error in /api/gemini/generate-alert:', error);
    const fallback = generateFallbackAlert(req.body?.incidentContext, req.body?.alertType, req.body?.customInstructions);
    res.json({ alert: fallback, source: 'simulated-engine' });
  }
});

// Endpoint 4: Comprehensive Response Report Generation
app.post('/api/gemini/generate-report', async (req, res) => {
  try {
    const { summaryData } = req.body;

    if (!ai) {
      const fallbackReport = generateFallbackReport(summaryData);
      return res.json({ report: fallbackReport, source: 'simulated-engine' });
    }

    const prompt = `You are the Response Planning Agent and Central Coordinator Agent for ReliefVerse AI.
Generate a comprehensive Executive Disaster Response Briefing Report based on this active incident data:
${JSON.stringify(summaryData || {}, null, 2)}

Provide a thorough, highly professional disaster response brief with the following sections:
1. EXECUTIVE SUMMARY & SITUATION OVERVIEW
2. ACTIVE INCIDENT BREAKDOWN & TRIAGE ANALYSIS
3. RESOURCE UTILIZATION & LOGISTICS STATUS
4. CRITICAL SECONDARY RISKS & THREAT VECTOR ASSESSMENT
5. RESCUE & MEDICAL OPERATIONS PERFORMANCE
6. HUMAN-IN-THE-LOOP APPROVAL AUDIT SUMMARY
7. STRATEGIC NEXT 12-HOUR ACTION DIRECTIVES

Write in a formal emergency command tone with clear section titles and bullet points.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    res.json({ report: response.text, source: 'gemini-3.8-flash' });
  } catch (error: any) {
    console.error('Error in /api/gemini/generate-report:', error);
    const fallback = generateFallbackReport(req.body?.summaryData);
    res.json({ report: fallback, source: 'simulated-engine' });
  }
});

// Fallback Generators for robust offline/demo execution
function generateFallbackIncidentAnalysis(incident: any) {
  const isFlood = (incident.type || '').toLowerCase().includes('flood');
  const isQuake = (incident.type || '').toLowerCase().includes('earthquake');
  const affected = Number(incident.affectedPeople) || 450;
  const injured = Number(incident.injuredPeople) || 28;

  const severity = affected > 1000 || injured > 50 ? 'CRITICAL' : affected > 300 ? 'HIGH' : 'MEDIUM';
  const urgency = severity === 'CRITICAL' ? 'IMMEDIATE' : 'HIGH';
  const risk = Math.min(98, Math.max(45, Math.round(affected / 20 + injured * 1.2)));

  return {
    severity,
    urgency,
    riskLevel: risk,
    estimatedAffected: Math.round(affected * 1.15),
    priorityScore: severity,
    priorityRationale: `High casualty exposure (${injured} injured, ${incident.missingPeople || 12} missing) with severe infrastructure degradation in ${incident.location || 'the target zone'}. Rapid dynamic triage formula places this above standard containment threshold.`,
    requiredResources: {
      boats: isFlood ? 6 : 1,
      rescueTeams: Math.max(2, Math.ceil(affected / 400)),
      ambulances: Math.max(3, Math.ceil(injured / 8)),
      doctors: Math.max(4, Math.ceil(injured / 10)),
      nurses: Math.max(8, Math.ceil(injured / 5)),
      foodKits: Math.max(500, affected * 2),
      waterLiters: Math.max(2000, affected * 5),
      medicalKits: Math.max(20, Math.ceil(injured / 2)),
      drones: 2,
      shelterTents: Math.max(10, Math.ceil(affected / 30)),
    },
    recommendedActions: [
      `Deploy Urban Search & Rescue teams immediately to ${incident.location} perimeter`,
      `Establish forward casualty triage post at safe staging point within 1.5 km`,
      `Distribute emergency rations and clean potable water supply to isolated pockets`,
      `Issue public evacuation order to secondary shelters before environmental deterioration`,
    ],
    secondaryRisks: [
      isFlood ? 'Potential embankment failure and contaminated waterborne pathogen surge' : 'Structural aftershocks and gas main ruptures',
      'Power grid failure impacting local medical refrigeration',
      'Access road obstruction delaying heavy logistics vehicles',
    ],
    humanApprovalRequired: true,
    humanReviewNotice: 'Dispatch authorization requires Commander signature due to mobilization of reserve medical units.',
  };
}

function generateFallbackCopilotReply(question: string, context: any) {
  const q = question.toLowerCase();
  if (q.includes('priority')) {
    return `### Priority Ranking Directive (Situation Analysis & Prioritization Agents)
Based on dynamic triage evaluation of active incidents:

1. **INC-101: South Riverbank Flash Flood (Sector 4)** - **CRITICAL**
   - **Reason**: 1,420 citizens trapped, 45 confirmed injured, rising water level (+12cm/hr).
   - **Immediate Action**: Dispatch Fast-Water Rescue Team R-01 and 6 motorized boats.
2. **INC-102: Western Ridge Landslide (Hill Road Pass)** - **HIGH**
   - **Reason**: Vital transport artery blocked, 18 trapped vehicles, unstable mud slope.
   - **Action**: Heavy clearing machinery + USAR Team R-03.
3. **INC-103: Industrial Warehouse Electrical Fire** - **MEDIUM**
   - **Reason**: Containment 60% complete; secondary hazmat risk neutralized.

*Human-in-the-Loop Protocol*: Approval required to reroute Rescue Team R-02 from standby to Sector 4.`;
  } else if (q.includes('rescue team') || q.includes('assigned')) {
    return `### Rescue Team Deployment Recommendation (Rescue Coordination Agent)
- **Recommendation**: Assign **Rescue Team Alpha (R-01 - Flood Specialization)** to South Riverbank.
  - **Status**: Currently AVAILABLE at Central Depo.
  - **ETA**: 14 minutes via bypass Highway 8.
  - **Equipment Match**: 4 Zodiac inflatable boats, 8 Swiftwater technicians, thermal imaging drone.
- **Backup**: Place **Team Delta (R-04 - Medical Rapid Response)** on 5-minute standby for triage staging.

*Action Required*: Confirm deployment via the **Rescue Coordination** tab.`;
  } else if (q.includes('medical') || q.includes('resource')) {
    return `### Medical Resource Distribution Strategy (Medical Support Agent)
- **St. Jude Trauma Center**: Direct all Tier-1 trauma patients (critical head/crush injuries); 14 ICU beds reserved.
- **City General Hospital**: Handle ambulatory wounded and dehydration cases; 42 beds available.
- **Field Triage Units**: Deploy 4 Mobile Ambulance Units to Sector 4 Community Center.
- **Supply Allocation**: Reallocate 600 units of Ringer's Lactate and burn dressings from Central Medical Warehouse.

*Constraint Warning*: Blood bank inventory for O-negative is at 38% buffer threshold.`;
  } else {
    return `### ReliefVerse Command Intelligence Assessment
- **Overall System Status**: OPERATIONAL with 3 active incidents under agent monitoring.
- **Immediate Threat**: Rising flood levels at Sector 4 and potential secondary dam overflow.
- **Agent Consensus**:
  1. Detection Agent confirms high acoustic and satellite anomalies in River Basin.
  2. Prioritization Agent designates Flood Sector 4 as highest priority.
  3. Resource Agent has calculated optimal pack distribution with 85% confidence.
- **Human Review Notice**: All critical resource deployments remain gated by Incident Commander sign-off.`;
  }
}

function generateFallbackAlert(incident: any, type: string, custom: string) {
  const loc = incident?.location || 'Sector 4 River Basin';
  return {
    title: `URGENT EMERGENCY WARNING: IMMEDIATE EVACUATION ORDER FOR ${loc.toUpperCase()}`,
    severity: 'CRITICAL',
    targetAudience: `Residents, businesses, and transit personnel in ${loc} and adjacent 3km zones`,
    smsMessage: `RELIEFVERSE ALERT: EVACUATION ORDER for ${loc}. Flash flooding imminent. Move to Highland Shelter immediately. Call 112 for rescue.`,
    broadcastMessage: `This is an official emergency broadcast from the Disaster Operations Center. A flash flood emergency is declared for ${loc}. All residents must evacuate immediately to designated relief shelters on higher ground. Do not drive through flooded roads. Emergency personnel are deploying.`,
    recommendedActions: [
      'Evacuate immediately to Highland Central Shelter (Capacity: 800)',
      'Turn off main electrical breakers and gas valves before leaving',
      'Take essential emergency medication and identification',
      'Monitor Local Radio 98.1 FM and ReliefVerse public tracker for real-time corridor updates',
    ],
    channels: ['Wireless Emergency Alerts (WEA)', 'Civil Defense Siren Network', 'Local Radio & TV (EAS)', 'Emergency SMS Gateway'],
  };
}

function generateFallbackReport(data: any) {
  return `# RELIEFVERSE AI DISASTER RESPONSE BRIEFING
**Classification**: OFFICIAL EMERGENCY USE ONLY
**Date/Time**: ${new Date().toLocaleString()}
**Operational State**: ACTIVE MULTI-ZONE COORDINATION

---

### 1. EXECUTIVE SUMMARY & SITUATION OVERVIEW
The ReliefVerse Agentic Ecosystem is actively managing multi-hazard disaster conditions spanning 3 distinct sectors. An estimated total of 3,180 civilians are within direct hazard zones, with 120 injuries treated and 18 individuals currently undergoing search and rescue extraction. Combined multi-agent coordination has stabilized primary logistical corridors.

### 2. ACTIVE INCIDENT BREAKDOWN & AGENT TRIAGE
- **INC-101: South River Basin Flash Flood**
  - **Triage Priority**: CRITICAL (Priority Score: 96/100)
  - **Population Affected**: 1,850 citizens
  - **Agent Action**: Swift-water rescue teams deployed; 14 boats operational in grid sectors A-D.
- **INC-102: Western Pass Mudslide**
  - **Triage Priority**: HIGH (Priority Score: 82/100)
  - **Status**: Road clearing at 45% completion; drone thermography scanning for buried vehicles.
- **INC-103: East Substation Hazmat/Fire**
  - **Triage Priority**: MEDIUM (Priority Score: 64/100)
  - **Status**: Controlled containment; toxic vapor plume dispersed by northward wind shift.

### 3. RESOURCE UTILIZATION & LOGISTICS MATRIX
- **Rescue Personnel**: 84% deployed (14 of 16 teams active).
- **Medical Capacities**:
  - Trauma Hospital Bed Utilization: 78% (34 ICU beds remaining).
  - Mobile Field Ambulances: 22 active, 4 reserve.
- **Relief Supply Reserves**:
  - Ready-to-Eat Food Kits: 8,400 distributed, 14,200 remaining in central depot.
  - Potable Drinking Water: 35,000 Liters delivered via tanker units.

### 4. CRITICAL SECONDARY RISKS
1. **Hydrological Stress**: Upstream reservoir level is at 91% capacity with moderate inflow forecast.
2. **Infrastructure Vulnerability**: Sector 4 highway bridge undergoing structural vibration monitoring.
3. **Epidemiological Risk**: Stagnant water collection in low-lying residential sectors; mosquito vector larvicide scheduled.

### 5. HUMAN-IN-THE-LOOP AUDIT & DECISION TRACEABILITY
- Total AI Recommendations Generated: 28
- Commander Approvals: 24 (85.7%)
- Modified Deployments: 3 (10.7%)
- Rejected Directives: 1 (3.6% - heavy vehicle dispatch held back due to unverified bridge rating)

### 6. STRATEGIC NEXT 12-HOUR DIRECTIVES
1. Maintain continuous aerial drone surveillance along Riverbank Sectors A-F.
2. Transfer non-critical patients from St. Jude Trauma Hospital to Secondary City Clinics.
3. Replenish high-calorie rations at North Community Shelter prior to nocturnal cycle.
4. Keep Central Coordinator Agent on 30-second synchronization interval.`;
}

// Development Vite integration vs Production static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ReliefVerse AI Command Center running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
