import React from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Card, CardHeader, StatCard, ModuleHeader, EmptyState } from '../ui/kit';
import {
  Users,
  AlertTriangle,
  ClipboardList,
  BellRing,
  ArrowRight,
  CalendarClock,
  MessageSquare,
  Flame,
  CircleDot,
  Droplets,
  Brain,
  Activity,
} from 'lucide-react';

const symptomCategoryIcon: Record<string, React.ElementType> = {
  bleeding: Droplets,
  pain: Flame,
  neurological: Brain,
  fetal: CircleDot,
};

const severityTone: Record<string, string> = {
  mild: 'bg-ink-100 text-ink-700',
  moderate: 'bg-amber-50 text-amber-700',
  severe: 'bg-brand-50 text-brand-700',
};

const urgencyChip: Record<string, string> = {
  high: 'bg-brand-50 text-brand-700 border-brand-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-ink-100 text-ink-600 border-ink-200',
};

interface NurseDashboardHomeProps {
  onNavigate: (moduleId: string) => void;
}

export const NurseDashboardHome: React.FC<NurseDashboardHomeProps> = ({ onNavigate }) => {
  const { roster, mother, symptoms, nurseAlerts, appointments, nurse } = useMaternalCare();

  const patients = [mother, ...roster];
  const highRisk = patients.filter(p => p.riskStatus === 'high');
  const pendingTriage = symptoms.filter(s => !s.reviewedByNurse);
  const unresolvedAlerts = nurseAlerts.filter(a => !a.isResolved);
  const upcoming = appointments
    .filter(a => a.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      <ModuleHeader
        title={`WELCOME, ${nurse.name.replace(', RN', '').toUpperCase()}`}
        subtitle={`${today} · ${nurse.department} · ${nurse.facility}`}
        actions={
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              On duty
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-ink-100 text-ink-600 font-semibold">
              {nurse.dutyHours}
            </span>
          </div>
        }
      />

      {/* Key clinical indicators */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active patients"
          value={patients.length}
          icon={<Users className="w-4.5 h-4.5" />}
          hint={`${patients.filter(p => p.riskStatus === 'low').length} routine · ${patients.filter(p => p.riskStatus === 'moderate').length} moderate`}
          onClick={() => onNavigate('patients')}
        />
        <StatCard
          label="High-risk"
          value={highRisk.length}
          tone="brand"
          icon={<AlertTriangle className="w-4.5 h-4.5" />}
          hint="Weekly maternal risk review"
          onClick={() => onNavigate('patients')}
        />
        <StatCard
          label="Awaiting triage"
          value={pendingTriage.length}
          tone="warning"
          icon={<ClipboardList className="w-4.5 h-4.5" />}
          hint="Unreviewed symptom logs"
          onClick={() => onNavigate('symptoms')}
        />
        <StatCard
          label="Critical alerts"
          value={unresolvedAlerts.length}
          tone="danger"
          icon={<BellRing className="w-4.5 h-4.5" />}
          hint="Unresolved alert queue"
          onClick={() => onNavigate('alerts')}
        />
      </div>

      <div className="mt-5 grid lg:grid-cols-3 gap-5">
        {/* Triage queue */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Triage queue"
            subtitle="Newest patient symptom logs awaiting review"
            action={
              <button
                onClick={() => onNavigate('symptoms')}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 cursor-pointer"
              >
                Open triage
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />
          <div className="divide-y divide-ink-200/70">
            {pendingTriage.slice(0, 4).map((log) => {
              const Icon = symptomCategoryIcon[log.category] ?? Activity;
              return (
                <button
                  key={log.id}
                  onClick={() => onNavigate('symptoms')}
                  className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-ink-50 transition-colors text-left cursor-pointer"
                >
                  <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${severityTone[log.severity] ?? 'bg-ink-100 text-ink-600'}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-ink-900 truncate">{log.symptomName}</p>
                    <p className="text-[11px] text-ink-500 truncate mt-0.5">
                      {log.category} · gestation week {log.gestationWeek}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${
                      log.severity === 'severe'
                        ? 'bg-brand-700 text-white border-transparent'
                        : log.severity === 'moderate'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-ink-100 text-ink-600 border-ink-200'
                    }`}>
                      {log.severity}
                    </span>
                    <p className="text-[10px] text-ink-400 mt-1">{log.timestamp}</p>
                  </div>
                </button>
              );
            })}
            {pendingTriage.length === 0 && (
              <EmptyState
                title="Triage queue clear"
                message="Every patient symptom log has been reviewed."
              />
            )}
          </div>
        </Card>

        {/* Right rail: alerts + upcoming appointments */}
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Critical alerts"
              subtitle={unresolvedAlerts.length > 0 ? `${unresolvedAlerts.length} unresolved` : 'All clear'}
            />
            <div className="px-5 pb-4 space-y-2.5">
              {unresolvedAlerts.slice(0, 3).map(a => (
                <div key={a.id} className="p-3 rounded-lg bg-ink-50 border border-ink-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${urgencyChip[a.urgency]}`}>
                      {a.urgency}
                    </span>
                    <span className="text-[10px] text-ink-400">{a.timestamp}</span>
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-ink-700 line-clamp-2">{a.message}</p>
                  <button
                    onClick={() => onNavigate('alerts')}
                    className="mt-2 text-[11px] font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                  >
                    Take action →
                  </button>
                </div>
              ))}
              {unresolvedAlerts.length === 0 && (
                <EmptyState title="No active alerts" />
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Upcoming appointments"
              action={
                <button
                  onClick={() => onNavigate('appointments')}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                >
                  Schedule
                </button>
              }
            />
            <div className="px-5 pb-5 space-y-3">
              {upcoming.map(a => (
                <div key={a.id} className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink-900 truncate">{a.title}</p>
                    <p className="text-[11px] text-ink-500">
                      {a.date} · {a.time} · {a.facility}
                    </p>
                  </div>
                </div>
              ))}
              {upcoming.length === 0 && <EmptyState title="Nothing scheduled" />}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3">Quick actions</p>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('communication')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-ink-50 hover:bg-ink-100 border border-ink-200 text-xs font-semibold text-ink-800 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-ink-500" />
                Message a patient
              </button>
              <button
                onClick={() => onNavigate('patients')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-ink-50 hover:bg-ink-100 border border-ink-200 text-xs font-semibold text-ink-800 transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4 text-ink-500" />
                Open patient roster
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
