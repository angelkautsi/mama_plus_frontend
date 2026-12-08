import type { FC } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Appointment } from '../../types';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  CheckCircle2,
  ShieldCheck,
  CalendarDays
} from 'lucide-react';

export const AppointmentsView: FC = () => {
  const {
    appointments,
    nurse
  } = useMaternalCare();

  const whoMilestones = [
    { week: 12, name: 'Contact 1: First Trimester Baseline & Ultrasound', isDone: true },
    { week: 20, name: 'Contact 2: Mid-Pregnancy Anatomy Scan', isDone: true },
    { week: 26, name: 'Contact 3: Gestational Diabetes & Anemia Screen', isDone: false, isCurrent: true },
    { week: 30, name: 'Contact 4: Blood Pressure & Pre-Eclampsia Review', isDone: false },
    { week: 34, name: 'Contact 5: Fetal Growth & Wellbeing Check', isDone: false },
    { week: 36, name: 'Contact 6: Birth Plan & Delivery Bag Finalization', isDone: false },
    { week: 38, name: 'Contact 7: Fetal Presentation & Pelvic Assessment', isDone: false },
    { week: 40, name: 'Contact 8: Full Term & Delivery Readiness', isDone: false },
  ];

  const upcomingApts = appointments.filter(
    appointment => appointment.status === 'upcoming' || appointment.status === 'rescheduled'
  );
  const pastApts = appointments.filter(
    appointment => appointment.status === 'completed' || appointment.status === 'missed'
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-ink-900">
                Antenatal Appointments
              </h1>
              <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full">
                WHO 8-Visit Model
              </span>
            </div>
            <p className="text-xs text-ink-500">
              Scheduled clinical check-ups, scans, and remote consultations with {nurse.facility}
            </p>
          </div>
        </div>

        <p className="rounded-lg border border-ink-200 bg-ink-50 px-4 py-2.5 text-xs font-medium text-ink-600">
          Your nurse or care team will schedule your visits.
        </p>
      </div>

      {/* WHO 8-Contact Timeline Tracker */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm">
        <h2 className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-ink-500" />
          WHO Recommended 8 Antenatal Care Contacts
        </h2>
        <p className="text-xs text-ink-500 mb-4">
          World Health Organization guidelines recommend a minimum of 8 maternal care contacts to reduce complications and ensure positive childbirth.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {whoMilestones.map((m, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg border text-xs transition-all ${
                m.isDone
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : m.isCurrent
                  ? 'bg-ink-50 border-ink-400 text-ink-900 ring-2 ring-ink-200'
                  : 'bg-ink-50 border-ink-200 text-ink-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[11px] uppercase tracking-wide">
                  Week {m.week}
                </span>
                {m.isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : m.isCurrent ? (
                  <span className="text-[10px] bg-ink-200 text-ink-900 px-1.5 py-0.5 rounded-md font-bold">
                    Next Due
                  </span>
                ) : (
                  <Clock className="w-3.5 h-3.5 text-ink-400" />
                )}
              </div>
              <p className="text-[11px] leading-snug font-medium line-clamp-2">
                {m.name}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Grid: Upcoming Appointments vs Completed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upcoming Visits */}
        <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-ink-100 pb-3">
            <h3 className="text-base font-bold text-ink-900 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-ink-500" />
              <span>Upcoming Visits ({upcomingApts.length})</span>
            </h3>
            <span className="text-xs text-ink-400">Synced to calendar</span>
          </div>

          <div className="space-y-3">
            {upcomingApts.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-lg bg-ink-50 border border-ink-200 text-xs space-y-2 hover:bg-ink-100 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-sm text-ink-900">{apt.title}</span>
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-ink-200 text-ink-800 shrink-0">
                    {apt.type.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-ink-600 pt-1">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-ink-500" />
                    <span>{apt.date} at {apt.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-ink-500" />
                    <span className="truncate">{apt.facility}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-ink-600">
                  <User className="w-3.5 h-3.5 text-ink-500" />
                  <span>Provider: <strong>{apt.providerName}</strong></span>
                </div>

                {apt.notes && (
                  <div className="bg-white rounded-lg p-2.5 border border-ink-200 text-ink-800 font-medium">
                    <strong className="block text-[10px] uppercase text-ink-500">Preparation:</strong>
                    {apt.notes}
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between border-t border-ink-200/60">
                  <span className="text-ink-400 text-[11px]">
                    Your nurse will confirm attendance and add follow-up instructions.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Completed Visits Archive */}
        <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-ink-100 pb-3">
            <h3 className="text-base font-bold text-ink-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Past Visits Archive ({pastApts.length})</span>
            </h3>
          </div>

          <div className="space-y-3">
            {pastApts.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-lg bg-ink-50 border border-ink-200/80 text-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-ink-800">{apt.title}</span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    apt.status === 'missed'
                      ? 'bg-brand-50 border border-brand-200 text-brand-700'
                      : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                  }`}>
                    {apt.status}
                  </span>
                </div>

                <p className="text-ink-500 text-[11px]">
                  {apt.status === 'missed' ? 'Scheduled for' : 'Attended on'} {apt.date} • {apt.facility} • {apt.providerName}
                </p>

                {apt.status === 'missed' ? (
                  <p className="rounded-lg border border-brand-200 bg-brand-50 p-2.5 text-ink-700">
                    This appointment was marked missed. Contact {nurse.name} to arrange a new visit.
                  </p>
                ) : apt.followUpInstructions ? (
                  <div className="rounded-lg border border-ink-200 bg-white p-2.5 text-ink-700">
                    <strong className="block text-[10px] uppercase text-ink-500">Nurse follow-up:</strong>
                    {apt.followUpInstructions}
                  </div>
                ) : apt.notes ? (
                  <div className="bg-white rounded-lg p-2.5 border border-ink-200 text-ink-700">
                    <strong className="block text-[10px] uppercase text-ink-500">Clinical Findings:</strong>
                    {apt.notes}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};
