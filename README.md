# ReliefVerse AI – AI Disaster Command Center

**An AI-powered disaster relief management platform designed to support disaster monitoring, incident analysis, prioritization, resource allocation, and emergency response coordination.**

## Overview

ReliefVerse AI is an AI-assisted disaster relief management platform that brings disaster monitoring and emergency response coordination into a unified command center.

The platform provides an interactive dashboard to monitor disaster incidents, visualize affected regions, coordinate rescue resources, and support operational decision-making through AI-powered capabilities.

## Features

- **Command Center Dashboard:** Centralized view of disaster activity, critical priorities, rescue squads, medical capacity, shelter status, and pending decisions.
- **Live Incidents:** View and track reported disaster incidents.
- **AI Agents:** Agent-based workflow for detection, analysis, prioritization, allocation, coordination, response, and monitoring.
- **AI Copilot:** AI-assisted interface for disaster-related operational support.
- **Disaster Map:** Interactive geospatial visualization of incidents, rescue teams, shelters, hospitals, and routes using Leaflet.
- **Resource Allocation:** Monitor and coordinate relief resources.
- **Rescue Coordination:** Support rescue team and emergency response coordination.
- **Reports & Analytics:** View disaster-related operational information and analytics.
- **Human Approval Workflow:** Human-in-the-loop approval for critical operational decisions.
## 📸 Project Screenshots

### Dashboard
![Dashboard](./screenshots/dashboard.png.jpeg)

### Disaster Management Map
![Disaster Map](./screenshots/Disaster_Map.png.jpeg)

### Live Incidents
![Live Incidents](./screenshots/Live_Incidents.png.jpeg)

### Resource Allocation
![Resource Allocation](./screenshots/Resource_Allocation.png.jpeg)

### Reports & Analytics
![Reports and Analytics](./screenshots/Reports&Analytics.png.jpeg)

### AI Agents
![AI Agents](./screenshots/AI_Agents.png.jpeg)

### AI Copilot
![AI Copilot](./screenshots/AI_Copilot.png.jpeg)

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| AI Integration | Google Gemini API |
| Mapping | Leaflet |
| Styling | Tailwind CSS |
| Icons | Lucide React |

## Project Structure

```text
reliefverse-ai/
│
├── screenshots/
│   ├── AI_Agents.png
│   ├── AI_Copilot.png
│   ├── dashboard.png
│   ├── Disaster_Map.png
│   ├── Live_Incidents.png
│   ├── Reports&Analytics.png
│   └── Resource_Allocation.png
│
├── src/
├── server.ts
├── package.json
├── package-lock.json
├── vite.config.ts
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

- Node.js
- npm
- Google Gemini API key (for Gemini-powered functionality)

### 1. Clone the repository

```bash
git clone https://github.com/Vizzapuakshaya/ReliefVerse-AI.git
```

### 2. Navigate to the project directory

```bash
cd ReliefVerse-AI
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root directory and configure the following variables:

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
```

Replace the placeholder with your own Gemini API key.

**Important:** Never commit your actual `.env` file or expose API keys in the repository. Use `.env.example` as the configuration reference.

### 5. Run the application

```bash
npm run dev
```

Open the local URL displayed in your terminal. The development server uses port `3000` by default.

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Build the application for production |
| `npm run start` | Start the server |
| `npm run lint` | Run TypeScript checks |

## Future Scope

- Integration with verified real-time disaster data sources.
- Enhanced disaster prediction and risk assessment.
- Improved emergency response planning.
- Integration with additional emergency service platforms.

## Disclaimer

ReliefVerse AI is a prototype developed to demonstrate AI-assisted disaster monitoring and relief coordination. The displayed disaster information may include demonstration data and should not be treated as verified live emergency information or used as a replacement for official emergency response systems.

## Author

**Vizzapu Akshaya**

- GitHub: [Vizzapuakshaya](https://github.com/Vizzapuakshaya)