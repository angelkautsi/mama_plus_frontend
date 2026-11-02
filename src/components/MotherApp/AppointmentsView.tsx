import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Appointment } from '../../types';
import { HOSPITAL, HOSPITAL_LOCATIONS } from '../../data/mockData';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronRight,
  ShieldCheck,
  CalendarDays
} from 'lucide-react';

export const AppointmentsView: React.FC = () => {
  const {
    mother,
    appointments,
    addAppointment,
    updateAppointmentStatus,
    nurse
  } = useMaternalCare();

  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newType, setNewType] = useState<Appointment['type']>('anc_visit');
  const [newDate, setNewDate] = useState<string>('2026-10-15');
  const [newTime, setNewTime] = useState<string>('10:00 AM');
  const [newLocation, setNewLocation] = useState<string>(HOSPITAL_LOCATIONS[0]);
  const [newNotes, setNewNotes] = useState<string>('');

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

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addAppointment({
      title: newTitle,
      type: newType,
      date: newDate,
      time: newTime,
      facility: `${HOSPITAL} · ${newLocation}`,
      providerName: nurse.name,
      status: 'upcoming',
      notes: newNotes,
    });

    setShowAddModal(false);
    setNewTitle('');
    setNewNotes('');
  };

  const upcomingApts = appointments.filter(a => a.status === 'upcoming');
  const completedApts = appointments.filter(a => a.status === 'completed');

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

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Book Appointment</span>
        </button>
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
                  <button
                    onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                    className="text-emerald-700 hover:text-emerald-800 font-bold text-[11px] flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark as Completed</span>
                  </button>
                  <span className="text-ink-400 text-[11px]">Reminder set</span>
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
              <span>Past Visits Archive ({completedApts.length})</span>
            </h3>
          </div>

          <div className="space-y-3">
            {completedApts.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-lg bg-ink-50 border border-ink-200/80 text-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-ink-800">{apt.title}</span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-700">
                    Completed
                  </span>
                </div>

                <p className="text-ink-500 text-[11px]">
                  Attended on {apt.date} • {apt.facility} • {apt.providerName}
                </p>

                {apt.notes && (
                  <div className="bg-white rounded-lg p-2.5 border border-ink-200 text-ink-700">
                    <strong className="block text-[10px] uppercase text-ink-500">Clinical Findings:</strong>
                    {apt.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Schedule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-lg border border-ink-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink-900">Book Maternal Appointment</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-ink-400 hover:text-ink-600 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-ink-700 mb-1">Appointment Purpose</label>
                <input
                  type="text"
                  placeholder="e.g. ANC Visit 4: Blood Pressure Check"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-ink-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Visit Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-ink-800"
                >
                  <option value="anc_visit">Routine ANC Contact</option>
                  <option value="ultrasound">Obstetric Ultrasound Scan</option>
                  <option value="lab_test">Laboratory Blood / Glucose Test</option>
                  <option value="postnatal_checkup">Postnatal Follow-Up</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-ink-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="10:00 AM"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-ink-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Ward / Unit</label>
                <select
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-ink-800"
                >
                  {HOSPITAL_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Instructions or Questions</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Inquire about leg cramps and ask about glucose test results."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-ink-800"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-ink-100 hover:bg-ink-200 text-ink-700 rounded-lg font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
