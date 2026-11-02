import React from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Card, CardHeader, StatCard, ModuleHeader } from '../ui/kit';
import {
  Users,
  Baby,
  ShieldAlert,
  Activity,
  UserCog,
  Stethoscope,
  BookOpen,
  ArrowRight,
  Database,
} from 'lucide-react';

interface AdminDashboardHomeProps {
  onNavigate: (moduleId: string) => void;
}

export const AdminDashboardHome: React.FC<AdminDashboardHomeProps> = ({ onNavigate }) => {
  const {
    users,
    nursesList,
    roster,
    mother,
    facilities,
    activityLogs,
    aiAuditLogs,
    currentUser,
  } = useMaternalCare();

  const mothers = [mother, ...roster];
  const activeAccounts = users.filter(u => u.status === 'active').length;
  const deactivatedAccounts = users.length - activeAccounts;
  const flaggedAudits = aiAuditLogs.filter(l => l.status === 'flagged').length;

  const riskCounts = {
    low: mothers.filter(m => m.riskStatus === 'low').length,
    moderate: mothers.filter(m => m.riskStatus === 'moderate').length,
    high: mothers.filter(m => m.riskStatus === 'high').length,
  };
  const riskTotal = mothers.length || 1;

  const quickLinks = [
    { id: 'users', label: 'User management', icon: UserCog, desc: 'Accounts, roles & deactivation' },
    { id: 'nurses_facilities', label: 'Staff & hospital', icon: Stethoscope, desc: 'Staff registry & bed capacity' },
    { id: 'content', label: 'Content library', icon: BookOpen, desc: 'Patient-facing education' },
    { id: 'monitoring', label: 'System audit logs', icon: Activity, desc: 'Compliance & activity trail' },
  ];

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      <ModuleHeader
        title={`SYSTEM OVERVIEW`}
        subtitle={`${today} · All maternity services under one roof`}
        actions={
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
              <Database className="w-3.5 h-3.5" />
              All systems operational
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-ink-100 text-ink-600 font-semibold">
              {currentUser.name}
            </span>
          </div>
        }
      />

      {/* Key governance indicators */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Enrolled mothers"
          value={mothers.length}
          icon={<Baby className="w-4.5 h-4.5" />}
          hint={`${riskCounts.high} flagged high-risk`}
          onClick={() => onNavigate('patients')}
        />
        <StatCard
          label="Active accounts"
          value={activeAccounts}
          icon={<Users className="w-4.5 h-4.5" />}
          hint={`${deactivatedAccounts} deactivated`}
          onClick={() => onNavigate('users')}
        />
        <StatCard
          label="On-duty nurses"
          value={nursesList.length}
          icon={<Stethoscope className="w-4.5 h-4.5" />}
          hint="Registry of care personnel"
          onClick={() => onNavigate('nurses_facilities')}
        />
        <StatCard
          label="Flagged AI audits"
          value={flaggedAudits}
          tone={flaggedAudits > 0 ? 'danger' : 'neutral'}
          icon={<ShieldAlert className="w-4.5 h-4.5" />}
          hint="Pending clinical review"
          onClick={() => onNavigate('ai_governance')}
        />
      </div>

      <div className="mt-5 grid lg:grid-cols-3 gap-5">
        {/* Risk distribution */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-ink-900">Maternal caseload risk distribution</h3>
              <p className="text-xs text-ink-500 mt-0.5">Live stratification across all enrolled mothers</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {[
              { label: 'Low risk', count: riskCounts.low, bar: 'w-full bg-emerald-500', tone: 'text-emerald-700' },
              { label: 'Moderate risk', count: riskCounts.moderate, bar: 'bg-amber-500', tone: 'text-amber-700' },
              { label: 'High risk', count: riskCounts.high, bar: 'bg-brand-600', tone: 'text-brand-700' },
            ].map(r => (
              <div key={r.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-ink-700">{r.label}</span>
                  <span className={`font-bold tabular-nums ${r.tone}`}>
                    {r.count} <span className="text-ink-400 font-semibold">({Math.round((r.count / riskTotal) * 100)}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-ink-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${r.bar === 'w-full bg-emerald-500' ? 'bg-emerald-500' : r.bar}`}
                    style={{ width: `${(r.count / riskTotal) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-ink-200/70 grid sm:grid-cols-3 gap-4 text-center">
            <div className="p-3 rounded-lg bg-ink-50 border border-ink-200">
              <p className="text-lg font-bold text-ink-900 tabular-nums">{nursesList.length}</p>
              <p className="text-[11px] text-ink-500 mt-0.5">Care nursing staff</p>
            </div>
            <div className="p-3 rounded-lg bg-ink-50 border border-ink-200">
              <p className="text-lg font-bold text-ink-900 tabular-nums">{facilities[0]?.maternityBedsAvailable ?? 0}</p>
              <p className="text-[11px] text-ink-500 mt-0.5">Maternity beds in ward</p>
            </div>
            <div className="p-3 rounded-lg bg-ink-50 border border-ink-200">
              <p className="text-lg font-bold text-ink-900 tabular-nums">{activityLogs.length}</p>
              <p className="text-[11px] text-ink-500 mt-0.5">Audit events logged</p>
            </div>
          </div>
        </Card>

        {/* Recent system activity */}
        <Card>
          <CardHeader
            title="Recent activity"
            subtitle="System-wide audit trail"
            action={
              <button
                onClick={() => onNavigate('monitoring')}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 cursor-pointer"
              >
                Full log
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />
          <div className="px-5 pb-5 space-y-3.5 max-h-[320px] overflow-y-auto">
            {activityLogs.slice(0, 6).map(log => (
              <div key={log.id} className="flex items-start gap-3">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] leading-snug text-ink-700">{log.description}</p>
                  <p className="text-[10px] text-ink-400 mt-0.5">
                    {log.userName} · {log.userRole} · {log.timestamp}
                  </p>
                </div>
              </div>
            ))}
            {activityLogs.length === 0 && (
              <p className="text-xs text-ink-400">No recorded events yet.</p>
            )}
          </div>
        </Card>
      </div>

      {/* Governance quick links */}
      <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickLinks.map(link => {
          const Icon = link.icon;
          return (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className="group text-left bg-white rounded-xl border border-ink-200 p-4 hover:border-ink-300 hover:shadow-sm transition-all cursor-pointer"
            >
              <span className="w-9 h-9 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center mb-3 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
                <Icon className="w-4.5 h-4.5" />
              </span>
              <p className="text-xs font-bold text-ink-900">{link.label}</p>
              <p className="text-[11px] text-ink-500 mt-1 leading-snug">{link.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
