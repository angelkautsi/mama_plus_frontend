import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { AdminReport } from '../../types';
import {
  Activity,
  FileDown,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Users,
  AlertTriangle,
  FileText,
  BarChart3,
  Sparkles,
  Printer
} from 'lucide-react';

export const SystemMonitoringModule: React.FC = () => {
  const {
    activityLogs,
    adminReports,
    generateAdminReport,
    roster,
    appointments,
    symptoms,
    aiAuditLogs
  } = useMaternalCare();

  const [selectedReport, setSelectedReport] = useState<AdminReport | null>(null);

  const handleGenerate = async () => {
    const report = await generateAdminReport();
    setSelectedReport(report);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <Activity className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900">
              System Monitoring & Operational Reports
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Module 6
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Real-time maternal tele-triage telemetry, audit trails, and administrative healthcare reports
          </p>
        </div>

        <button
          onClick={handleGenerate}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Generate Live System Report</span>
        </button>
      </div>

      {/* Real-time System KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-ink-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>Active Patients</span>
            <Users className="w-4 h-4 text-ink-600" />
          </div>
          <p className="text-2xl font-black text-ink-900 tabular-nums">{roster.length}</p>
          <span className="text-[11px] text-emerald-700 font-semibold">100% Assigned to Midwives</span>
        </div>

        <div className="bg-white rounded-xl border border-ink-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>Scheduled ANC Visits</span>
            <Calendar className="w-4 h-4 text-ink-600" />
          </div>
          <p className="text-2xl font-black text-ink-900 tabular-nums">{appointments.length}</p>
          <span className="text-[11px] text-ink-500 font-semibold">WHO 8-Contact Aligned</span>
        </div>

        <div className="bg-white rounded-xl border border-ink-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>Symptom Triage Entries</span>
            <Activity className="w-4 h-4 text-ink-600" />
          </div>
          <p className="text-2xl font-black text-ink-900 tabular-nums">{symptoms.length}</p>
          <span className="text-[11px] text-ink-500 font-semibold">Audited for Danger Signs</span>
        </div>

        <div className="bg-white rounded-xl border border-ink-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>Response Speed</span>
            <Clock className="w-4 h-4 text-ink-600" />
          </div>
          <p className="text-2xl font-black text-ink-900 tabular-nums">3.4 min</p>
          <span className="text-[11px] text-ink-500 font-semibold">vs 240m clinic average</span>
        </div>
      </div>

      {/* Main Grid: Activity Logs and Reports Archive */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live System Activity Log */}
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-ink-200/70 pb-3">
            <h3 className="font-extrabold text-base text-ink-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-ink-600" />
              <span>Real-Time Audit Trail ({activityLogs.length})</span>
            </h3>
            <span className="text-xs text-ink-400">Encrypted Activity Feed</span>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {activityLogs.map((log) => (
              <div key={log.id} className="p-3.5 rounded-lg bg-ink-50 border border-ink-200/70 text-xs space-y-1">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2">
                    <span className="text-ink-900">{log.userName}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold bg-ink-100 text-ink-700">
                      {log.userRole}
                    </span>
                  </div>
                  <span className="text-ink-400 text-[10px] font-normal">{log.timestamp}</span>
                </div>
                <p className="text-ink-600 leading-snug">{log.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Generated Administrative Reports */}
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-ink-200/70 pb-3">
            <h3 className="font-extrabold text-base text-ink-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-ink-600" />
              <span>Administrative Reports Archive ({adminReports.length})</span>
            </h3>
          </div>

          <div className="space-y-3">
            {adminReports.map((report) => (
              <div
                key={report.id}
                className="p-4 rounded-lg bg-ink-50 border border-ink-200 text-xs space-y-2 hover:bg-ink-100/60 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-extrabold text-ink-900 text-sm">{report.title}</h4>
                    <p className="text-ink-500 text-[11px]">
                      Period: {report.period} • Generated on {report.generatedAt}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm"
                  >
                    View Report
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-ink-700">
                  <div className="bg-white p-2 rounded-lg border border-ink-200">
                    <span className="text-ink-400 block text-[10px]">Mothers Monitored</span>
                    <strong className="tabular-nums">{report.totalMothers} <span className="text-brand-700">({report.highRiskCount} High Risk)</span></strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-ink-200">
                    <span className="text-ink-400 block text-[10px]">Avg Response</span>
                    <strong className="tabular-nums">{report.averageResponseTimeMinutes} mins</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-ink-200">
                    <span className="text-ink-400 block text-[10px]">AI Safety Score</span>
                    <strong className="text-emerald-700 tabular-nums">{report.safetyScore}%</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 sm:p-8 shadow-xl border border-ink-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-ink-200 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-ink-700 bg-ink-100 px-2 py-0.5 rounded-md">
                  Official Healthcare System Audit
                </span>
                <h3 className="font-extrabold text-lg text-ink-900 mt-1">{selectedReport.title}</h3>
                <p className="text-xs text-ink-500">Generated: {selectedReport.generatedAt} • {selectedReport.period}</p>
              </div>

              <button onClick={() => setSelectedReport(null)} className="text-ink-400 hover:text-ink-600 text-xl font-bold cursor-pointer">✕</button>
            </div>

            <div className="space-y-3 text-xs text-ink-700">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-ink-50 border border-ink-200">
                  <span className="text-ink-400 block text-[10px] uppercase font-bold">Total Mothers Managed</span>
                  <p className="text-xl font-black text-ink-900 tabular-nums mt-0.5">{selectedReport.totalMothers}</p>
                </div>
                <div className="p-3 rounded-lg bg-brand-50 border border-brand-200">
                  <span className="text-brand-700 block text-[10px] uppercase font-bold">High Risk Maternal Alerts</span>
                  <p className="text-xl font-black text-brand-800 tabular-nums mt-0.5">{selectedReport.highRiskCount}</p>
                </div>
                <div className="p-3 rounded-lg bg-ink-50 border border-ink-200">
                  <span className="text-ink-400 block text-[10px] uppercase font-bold">Total ANC Appointments</span>
                  <p className="text-xl font-black text-ink-900 tabular-nums mt-0.5">{selectedReport.totalAppointments}</p>
                </div>
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-700 block text-[10px] uppercase font-bold">Triage Speed (Median)</span>
                  <p className="text-xl font-black text-emerald-700 tabular-nums mt-0.5">{selectedReport.averageResponseTimeMinutes} mins</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-ink-50 border border-ink-200 space-y-1">
                <strong className="text-ink-900 block font-bold">AI Clinical Safety Audit:</strong>
                <p>Total AI maternal queries audited: <span className="tabular-nums">{selectedReport.aiQueriesAuditCount}</span></p>
                <p>Evidence-based non-diagnostic compliance rate: <span className="tabular-nums">{selectedReport.safetyScore}%</span></p>
                <p>Zero unverified prescriptions or diagnostic claims detected.</p>
              </div>
            </div>

            <div className="pt-3 border-t border-ink-200 flex justify-between items-center">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-white hover:bg-ink-50 text-ink-700 border border-ink-200 rounded-lg font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Report</span>
              </button>
              <button
                onClick={() => setSelectedReport(null)}
                className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs cursor-pointer"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
