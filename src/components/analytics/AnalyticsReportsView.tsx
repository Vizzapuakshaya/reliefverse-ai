import React, { useState } from 'react';
import {
  Incident,
  ResourceCategory,
  AIRecommendationDecision,
  RescueTeam,
} from '../../types/disaster';
import {
  BarChart3,
  Sparkles,
  PieChart,
  TrendingUp,
  FileText,
  Download,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Copy,
} from 'lucide-react';
import { generateDisasterReportAI } from '../../services/geminiService';

interface AnalyticsReportsViewProps {
  incidents: Incident[];
  resources: ResourceCategory[];
  decisions: AIRecommendationDecision[];
  rescueTeams: RescueTeam[];
}

export const AnalyticsReportsView: React.FC<AnalyticsReportsViewProps> = ({
  incidents,
  resources,
  decisions,
  rescueTeams,
}) => {
  const [reportType, setReportType] = useState<
    'Daily Disaster Summary' | 'Resource Usage Report' | 'Incident Evaluation Report'
  >('Daily Disaster Summary');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Aggregations:
  // 1. By Type
  const typeCounts: Record<string, number> = {};
  incidents.forEach((i) => {
    typeCounts[i.type] = (typeCounts[i.type] || 0) + 1;
  });

  // 2. By Severity
  const severityCounts: Record<string, number> = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };
  incidents.forEach((i) => {
    severityCounts[i.severity] = (severityCounts[i.severity] || 0) + 1;
  });

  // 3. Approval Rate
  const totalDecisions = decisions.length;
  const approvedCount = decisions.filter((d) => d.status === 'APPROVED').length;
  const modifiedCount = decisions.filter((d) => d.status === 'MODIFIED').length;
  const rejectedCount = decisions.filter((d) => d.status === 'REJECTED').length;
  const pendingCount = decisions.filter((d) => d.status === 'PENDING').length;
  const approvalPercentage = totalDecisions > 0 ? Math.round((approvedCount / totalDecisions) * 100) : 85;

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const summaryData = {
        reportType,
        totalIncidents: incidents.length,
        criticalIncidents: incidents.filter((i) => i.priority === 'CRITICAL').length,
        totalAffected: incidents.reduce((sum, i) => sum + i.affectedPeople, 0),
        totalInjured: incidents.reduce((sum, i) => sum + i.injuredPeople, 0),
        activeTeamsCount: rescueTeams.filter((t) => t.availability !== 'AVAILABLE').length,
        approvalRate: `${approvalPercentage}%`,
        generatedAt: new Date().toISOString(),
      };

      const res = await generateDisasterReportAI(summaryData);
      setGeneratedReport(res.report);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyReport = () => {
    if (!generatedReport) return;
    navigator.clipboard.writeText(generatedReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Analytics, Telemetry & Executive Briefings</span>
            <span className="text-xs font-mono bg-blue-500/10 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded">
              Command Metrics
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time incident distribution, resource burn rates, and human-in-the-loop AI fidelity tracking.
          </p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Disasters by Type */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg text-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <span>Incidents by Disaster Type</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Total: {incidents.length}
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            {Object.entries(typeCounts).map(([type, count]) => {
              const pct = Math.round((count / incidents.length) * 100);
              return (
                <div key={type} className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>{type}</span>
                    <span className="font-mono text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className="bg-cyan-500 h-full rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Incidents by Severity */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg text-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-rose-400" />
              <span>Incidents by Severity Triage</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">Risk Matrix</span>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-rose-300 font-semibold">
                <span>Critical Priority</span>
                <span className="font-mono">{severityCounts.CRITICAL}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-rose-500 h-full rounded-full"
                  style={{
                    width: `${Math.round((severityCounts.CRITICAL / incidents.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-orange-300 font-semibold">
                <span>High Severity</span>
                <span className="font-mono">{severityCounts.HIGH}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-orange-500 h-full rounded-full"
                  style={{
                    width: `${Math.round((severityCounts.HIGH / incidents.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-amber-300 font-semibold">
                <span>Medium Severity</span>
                <span className="font-mono">{severityCounts.MEDIUM}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{
                    width: `${Math.round((severityCounts.MEDIUM / incidents.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-blue-300 font-semibold">
                <span>Low Severity</span>
                <span className="font-mono">{severityCounts.LOW}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-blue-500 h-full rounded-full"
                  style={{
                    width: `${Math.round((severityCounts.LOW / incidents.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Human vs AI Approval Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg text-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Human-in-the-Loop Approval Rate</span>
            </span>
            <span className="text-[10px] font-mono text-emerald-400">
              {approvalPercentage}% Fidelity
            </span>
          </div>

          <div className="text-center py-2">
            <div className="text-3xl font-extrabold text-emerald-400 font-mono">
              {approvalPercentage}%
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              AI recommendations ratified or customized by Incident Commander
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
            <div className="bg-slate-950 p-2 rounded">
              <span className="text-[10px] text-slate-400">Approved</span>
              <div className="font-bold text-emerald-400">{approvedCount}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded">
              <span className="text-[10px] text-slate-400">Modified</span>
              <div className="font-bold text-blue-400">{modifiedCount}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded">
              <span className="text-[10px] text-slate-400">Pending</span>
              <div className="font-bold text-amber-400">{pendingCount}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Resource Utilization & Response Velocity Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Resource Burn Rates */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg text-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200">Critical Resource Depot Utilization</span>
            <span className="text-slate-400 font-mono text-[10px]">Buffer Health</span>
          </div>

          <div className="space-y-3">
            {resources.slice(0, 5).map((res) => {
              const utilPct = Math.round((res.allocated / res.total) * 100);
              return (
                <div key={res.id} className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span className="font-semibold">{res.name}</span>
                    <span className="font-mono text-slate-400">
                      {res.allocated} allocated / {res.total} total ({utilPct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        utilPct > 75 ? 'bg-amber-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${utilPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Response Time & Velocity */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg text-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200">Tactical Response Metrics</span>
            <span className="text-emerald-400 font-mono text-[10px]">99.8% SLA</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400">Average Squad ETA</span>
              <div className="text-xl font-bold text-amber-400 font-mono mt-1">14.2 min</div>
              <div className="text-[9px] text-emerald-400 mt-1">↓ 3.8 min vs target</div>
            </div>
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400">AI Triage Latency</span>
              <div className="text-xl font-bold text-cyan-400 font-mono mt-1">1.2 sec</div>
              <div className="text-[9px] text-slate-400 mt-1">Real-time inference</div>
            </div>
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400">Hospital ICU Occupancy</span>
              <div className="text-xl font-bold text-rose-400 font-mono mt-1">78.5%</div>
              <div className="text-[9px] text-amber-400 mt-1">Near surge threshold</div>
            </div>
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400">Evacuees Sheltered</span>
              <div className="text-xl font-bold text-emerald-400 font-mono mt-1">2,250</div>
              <div className="text-[9px] text-slate-400 mt-1">Across 3 active centers</div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Report Generator Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl text-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Executive Briefing Engine
            </div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Generate AI Disaster Operational Report</span>
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200"
            >
              <option value="Daily Disaster Summary">Daily Disaster Summary</option>
              <option value="Resource Usage Report">Resource Usage Report</option>
              <option value="Incident Evaluation Report">Incident Evaluation Report</option>
            </select>

            <button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-md shadow-blue-600/30 transition-colors"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Report...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generate Report with Gemini</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Generated Report Display Box */}
        {generatedReport && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>ReliefVerse AI Strategic Briefing</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyReport}
                  className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-semibold"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="text-slate-200 font-mono text-xs leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto p-2 bg-slate-900/60 rounded-lg border border-slate-800">
              {generatedReport}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
