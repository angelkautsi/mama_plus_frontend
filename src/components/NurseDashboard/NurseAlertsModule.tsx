import React from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  Bell,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
  HelpCircle,
  Pill,
  MessageSquare,
  ShieldAlert
} from 'lucide-react';

interface NurseAlertsModuleProps {
  onOpenChat: (patientId: string) => void;
  onOpenPatientChart: (patientId: string) => void;
}

export const NurseAlertsModule: React.FC<NurseAlertsModuleProps> = ({ onOpenChat, onOpenPatientChart }) => {
  const {
    nurseAlerts,
    markAlertResolved,
    markAlertRead,
    emergencyAlertActive,
    clearEmergencyAlert,
    mother
  } = useMaternalCare();

  const unresolvedAlerts = nurseAlerts.filter(a => !a.isResolved);
  const resolvedAlerts = nurseAlerts.filter(a => a.isResolved);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-brand-50 text-brand-700">
              <Bell className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900 font-sans">
              Clinical Alerts & Triage Notifications
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Nurse Module 6
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Review urgent notifications about concerning symptoms, appointment issues, and patient support requests
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-200">
            {unresolvedAlerts.length} Action Items Pending
          </span>
        </div>
      </div>

      {/* Emergency Active Banner */}
      {emergencyAlertActive && (
        <div className="p-5 rounded-xl bg-brand-700 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-7 h-7 text-white shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-white text-brand-700 text-[10px] font-black uppercase px-2 py-0.5 rounded-md">
                  Priority 1 Emergency Alert
                </span>
                <h3 className="font-black text-base">
                  Emergency SOS Active: {mother.name} (Week {mother.gestationWeek})
                </h3>
              </div>
              <p className="text-xs text-brand-100 mt-1">
                Patient triggered SOS dispatch. Review obstetric pass and contact hospital triage immediately.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onOpenPatientChart(mother.id)}
              className="px-3.5 py-2 bg-white text-brand-700 hover:bg-brand-50 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Open Obstetric Pass
            </button>
            <button
              onClick={clearEmergencyAlert}
              className="px-3.5 py-2 bg-brand-800 hover:bg-brand-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Acknowledge & Clear
            </button>
          </div>
        </div>
      )}

      {/* Active Unresolved Alerts List */}
      <div className="space-y-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
          Unresolved Priority Clinical Alerts ({unresolvedAlerts.length})
        </h3>

        {unresolvedAlerts.length === 0 ? (
          <div className="p-10 bg-white rounded-xl border border-ink-200 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h4 className="font-bold text-ink-900 text-sm">All Patient Alerts Handled</h4>
            <p className="text-xs text-ink-500">There are no pending alerts requiring clinical intervention.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {unresolvedAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs ${
                  alert.urgency === 'high'
                    ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-100'
                    : alert.urgency === 'medium'
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-ink-50 border-ink-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    alert.urgency === 'high'
                      ? 'bg-brand-100 text-brand-700'
                      : alert.urgency === 'medium'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-ink-200 text-ink-700'
                  }`}>
                    {alert.type === 'red_flag_symptom' && <AlertTriangle className="w-5 h-5" />}
                    {alert.type === 'appointment_issue' && <Calendar className="w-5 h-5" />}
                    {alert.type === 'support_request' && <HelpCircle className="w-5 h-5" />}
                    {alert.type === 'missed_medication' && <Pill className="w-5 h-5" />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-ink-900 text-sm">{alert.patientName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        alert.urgency === 'high'
                          ? 'bg-brand-50 text-brand-700 border border-brand-200'
                          : alert.urgency === 'medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-ink-100 text-ink-700 border border-ink-200'
                      }`}>
                        {alert.urgency} Urgency
                      </span>
                      <span className="text-[11px] text-ink-400 tabular-nums">{alert.timestamp}</span>
                    </div>
                    <p className="text-ink-700 text-xs leading-relaxed max-w-2xl">{alert.message}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onOpenChat(alert.patientId)}
                    className="px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Contact Patient</span>
                  </button>

                  <button
                    onClick={() => markAlertResolved(alert.id)}
                    className="px-3.5 py-2 bg-white hover:bg-ink-50 text-ink-700 rounded-lg font-semibold border border-ink-200 cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolved Alerts Archive */}
      {resolvedAlerts.length > 0 && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Resolved Alerts History ({resolvedAlerts.length})
          </h3>
          <div className="space-y-2">
            {resolvedAlerts.map((alert) => (
              <div key={alert.id} className="p-3 bg-ink-50 rounded-lg border border-ink-200/70 text-xs flex items-center justify-between text-ink-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span><strong>{alert.patientName}:</strong> {alert.message}</span>
                </div>
                <span className="text-[11px] text-ink-400 tabular-nums">{alert.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
