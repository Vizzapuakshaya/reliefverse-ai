import React, { useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Shield,
  Loader2,
  HelpCircle,
  X,
  ExternalLink,
} from 'lucide-react';
import { askAICopilot } from '../../services/geminiService';
import { Incident, RescueTeam, Shelter, Hospital } from '../../types/disaster';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  incidents: Incident[];
  rescueTeams: RescueTeam[];
  shelters: Shelter[];
  hospitals: Hospital[];
  onOpenApprovalQueue?: () => void;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onClose,
  incidents,
  rescueTeams,
  shelters,
  hospitals,
  onOpenApprovalQueue,
}) => {
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<
    Array<{
      id: string;
      sender: 'user' | 'ai';
      text: string;
      source?: string;
      timestamp: string;
    }>
  >([
    {
      id: 'init-1',
      sender: 'ai',
      text: `### ReliefVerse AI Copilot Initialized
**System Role**: Central Coordinator & Operational Advisor
**Active Surveillance**: ${incidents.length} Incidents | ${rescueTeams.length} Rescue Teams | ${shelters.length} Evacuee Shelters

How can I assist Incident Command? You can ask strategic triage, resource distribution, risk mitigation, or operational planning questions.`,
      source: 'gemini-3.8-flash',
      timestamp: '10:30 AM',
    },
  ]);

  if (!isOpen) return null;

  const quickQuestions = [
    'What should be the response priority for these incidents?',
    'Which rescue team should be assigned to the flood in Area A?',
    'How should available medical resources be distributed?',
    'What are the major secondary risks?',
    'Generate an emergency response plan.',
  ];

  const handleSend = async (queryText?: string) => {
    const q = queryText || inputQuery;
    if (!q.trim() || isLoading) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: 'user' as const,
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const systemContext = {
        incidentsCount: incidents.length,
        criticalIncidents: incidents.filter((i) => i.priority === 'CRITICAL').map((i) => ({
          id: i.id,
          title: i.title,
          location: i.location,
          affected: i.affectedPeople,
          injured: i.injuredPeople,
        })),
        availableTeams: rescueTeams.filter((t) => t.availability === 'AVAILABLE').map((t) => ({
          id: t.id,
          name: t.name,
          specialization: t.specialization,
        })),
        sheltersSummary: shelters.map((s) => ({
          name: s.name,
          occupancy: `${s.occupied}/${s.capacity}`,
        })),
        hospitalsSummary: hospitals.map((h) => ({
          name: h.name,
          icuAvailable: h.icuAvailable,
          surgeStatus: h.emergencyStatus,
        })),
      };

      const result = await askAICopilot(q, systemContext);

      const aiMsg = {
        id: `ai-${Date.now()}`,
        sender: 'ai' as const,
        text: result.reply,
        source: result.source,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai' as const,
          text: `⚠️ Operational Warning: ${err?.message || 'Agent link interrupted.'}`,
          source: 'error-handler',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-[1500] w-full sm:w-[460px] bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col text-slate-100 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <span>ReliefVerse AI Copilot</span>
              <span className="text-[10px] font-mono bg-blue-500/20 text-blue-300 px-1.5 py-0.2 rounded border border-blue-500/30">
                gemini-3.8-flash
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              Agentic Command Advisor & Human Decision Assistant
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Human Gate Alert Badge */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between text-[11px] text-amber-300">
        <div className="flex items-center gap-1.5 font-medium">
          <Shield className="w-3.5 h-3.5 text-amber-400" />
          <span>Autonomous suggestions require Commander sign-off</span>
        </div>
        {onOpenApprovalQueue && (
          <button
            onClick={() => {
              onClose();
              onOpenApprovalQueue();
            }}
            className="underline hover:text-amber-200 text-[10px] font-semibold"
          >
            Review Queue →
          </button>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="p-3 bg-slate-950/50 border-b border-slate-800/80">
        <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" /> Quick Tactical Directives:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2 py-1 rounded-md text-left transition-colors truncate max-w-full"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div className="text-[10px] font-mono text-slate-500 mb-1 flex items-center gap-1">
              <span>{msg.sender === 'user' ? 'Incident Commander' : 'ReliefVerse AI Agent'}</span>
              <span>·</span>
              <span>{msg.timestamp}</span>
              {msg.source && (
                <span className="text-[9px] text-blue-400 bg-blue-950 px-1 rounded">
                  {msg.source}
                </span>
              )}
            </div>

            <div
              className={`p-3.5 rounded-xl max-w-[92%] text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                  : 'bg-slate-800/90 text-slate-200 border border-slate-700/80 rounded-tl-none whitespace-pre-wrap'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-blue-400 bg-slate-800/60 p-3 rounded-lg border border-slate-700">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Consulting Situation Analysis & Prioritization Agents...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask Copilot (e.g. Which hospital has ICU capacity?)"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={isLoading || !inputQuery.trim()}
            className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-colors flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
