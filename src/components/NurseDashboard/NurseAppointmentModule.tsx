import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Appointment } from '../../types';
import { HOSPITAL, HOSPITAL_LOCATIONS } from '../../data/mockData';
import {
  Calendar,
  Clock,
  Plus,
  CheckCircle2,
  MapPin,
  User,
  Edit2,
  CalendarCheck,
  CalendarX,
  AlertCircle
} from 'lucide-react';

export const NurseAppointmentModule: React.FC = () => {
  const {
    appointments,
    roster,
    nurse,
    nurseCreateAppointment,
    nurseUpdateAppointment
  } = useMaternalCare();

  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [completionAppointment, setCompletionAppointment] = useState<Appointment | null>(null);
  const [followUpInstructions, setFollowUpInstructions] = useState('');
  const [completionError, setCompletionError] = useState('');
  const [appointmentSaveError, setAppointmentSaveError] = useState('');

  // Form State
  const [aptTitle, setAptTitle] = useState<string>('ANC Contact: Gestational Progress & Vitals Check');
  const [aptPatientId, setAptPatientId] = useState<string>(roster[0]?.id || '');
  const [aptType, setAptType] = useState<Appointment['type']>('anc_visit');
  const [aptDate, setAptDate] = useState<string>('2026-10-12');
  const [aptTime, setAptTime] = useState<string>('09:30 AM');
  const [aptLocation, setAptLocation] = useState<string>(HOSPITAL_LOCATIONS[0]);
  const [aptNotes, setAptNotes] = useState<string>('Check blood pressure, urine dipstick, and fetal heart auscultation.');

  // Legacy facility strings (pre single-hospital model) map back to a ward location
  const setAptFacilityCompat = (facility: string) => {
    setAptLocation(facility.includes(' · ')
      ? facility.split(' · ').slice(1).join(' · ')
      : HOSPITAL_LOCATIONS[0]);
  };

  const handleSaveAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptTitle.trim()) return;

    const patient = roster.find(p => p.id === aptPatientId) || roster[0];
    setAppointmentSaveError('');
    try {
      if (editingApt) {
        await nurseUpdateAppointment(editingApt.id, {
          title: aptTitle.trim(),
          type: aptType,
          date: aptDate,
          time: aptTime,
          facility: `${HOSPITAL} · ${aptLocation}`,
          notes: aptNotes.trim(),
        });
        setEditingApt(null);
      } else {
        if (!patient) {
          setAppointmentSaveError('Select a patient before scheduling.');
          return;
        }
        await nurseCreateAppointment({
          title: `${aptTitle.trim()} - (${patient.name})`,
          type: aptType,
          date: aptDate,
          time: aptTime,
          facility: `${HOSPITAL} · ${aptLocation}`,
          providerName: nurse.name,
          status: 'upcoming',
          notes: aptNotes.trim(),
          recommendedWeek: patient.gestationWeek + 1,
          isWhoMandatory: true,
        }, aptPatientId);
      }
      setShowModal(false);
    } catch (error) {
      setAppointmentSaveError(
        error instanceof Error ? error.message : 'Unable to save the appointment.'
      );
    }
  };

  const handleCompleteAppointment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!completionAppointment || !followUpInstructions.trim()) return;
    setCompletionError('');
    try {
      await nurseUpdateAppointment(completionAppointment.id, {
        status: 'completed',
        followUpInstructions: followUpInstructions.trim(),
      });
      setCompletionAppointment(null);
      setFollowUpInstructions('');
    } catch (error) {
      setCompletionError(
        error instanceof Error ? error.message : 'Unable to complete this appointment.'
      );
    }
  };

  const handleEdit = (apt: Appointment) => {
    setEditingApt(apt);
    setAptTitle(apt.title);
    setAptType(apt.type);
    setAptDate(apt.date);
    setAptTime(apt.time);
    setAptFacilityCompat(apt.facility);
    setAptNotes(apt.notes || '');
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <Calendar className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900 font-sans">
              Appointment Scheduling & Care Coordination
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Nurse Module 2
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Schedule antenatal contacts, ultrasound scans, lab tests, and manage clinical visits for your assigned mothers
          </p>
        </div>

        <button
          onClick={() => {
            setEditingApt(null);
            setAppointmentSaveError('');
            setShowModal(true);
          }}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Patient Appointment</span>
        </button>
      </div>

      {/* Appointments List Table */}
      <div className="bg-white rounded-xl border border-ink-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-ink-700">
            <thead className="bg-ink-50 border-b border-ink-200 text-[11px] uppercase tracking-wider font-semibold text-ink-500">
              <tr>
                <th className="py-3.5 px-4">Visit Purpose</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Facility / Location</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Nurse Management</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200/70">
              {appointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-ink-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <h4 className="font-bold text-ink-900 text-xs">{apt.title}</h4>
                    {apt.notes && <p className="text-ink-500 text-[11px] mt-0.5">{apt.notes}</p>}
                    {apt.followUpInstructions && (
                      <p className="mt-1 text-[11px] text-emerald-700">
                        Follow-up: {apt.followUpInstructions}
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="bg-ink-100 text-ink-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">
                      {apt.type.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-ink-800 tabular-nums">{apt.date}</div>
                    <div className="text-ink-400 text-[11px] tabular-nums">{apt.time}</div>
                  </td>

                  <td className="py-3.5 px-4 text-ink-600">
                    {apt.facility}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      apt.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : apt.status === 'upcoming'
                        ? 'bg-ink-100 text-ink-700 border border-ink-200'
                        : apt.status === 'missed'
                        ? 'bg-brand-50 text-brand-700 border border-brand-200'
                        : 'bg-ink-50 text-ink-500 border border-ink-200'
                    }`}>
                      {apt.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right space-x-1.5">
                    {apt.status === 'upcoming' && (
                      <button
                        onClick={() => {
                          setCompletionAppointment(apt);
                          setFollowUpInstructions('');
                          setCompletionError('');
                        }}
                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-semibold cursor-pointer"
                      >
                        Complete & follow up
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(apt)}
                      className="px-2.5 py-1 bg-white border border-ink-200 hover:bg-ink-50 text-ink-700 rounded-lg text-[11px] font-semibold cursor-pointer"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {completionAppointment && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCompleteAppointment}
            className="w-full max-w-md space-y-4 rounded-xl border border-ink-200 bg-white p-6 shadow-xl"
          >
            <div>
              <h3 className="text-lg font-bold text-ink-900">Complete appointment</h3>
              <p className="mt-1 text-xs text-ink-500">{completionAppointment.title}</p>
            </div>
            <label className="block text-xs font-semibold text-ink-700">
              Follow-up instructions for the mother
              <textarea
                value={followUpInstructions}
                onChange={event => setFollowUpInstructions(event.target.value)}
                maxLength={1000}
                required
                rows={4}
                className="mt-1 w-full rounded-lg border border-ink-300 p-3 text-sm font-normal text-ink-800 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </label>
            {completionError && (
              <p role="alert" className="text-xs text-brand-700">{completionError}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCompletionAppointment(null)}
                className="rounded-lg border border-ink-200 px-4 py-2 text-xs font-semibold text-ink-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!followUpInstructions.trim()}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Save follow-up & complete
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-ink-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink-900">
                {editingApt ? 'Update Appointment' : 'Schedule Care Appointment'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-ink-400 hover:text-ink-600 text-xl font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveAppointment} className="space-y-3 text-xs sm:text-sm">
              {appointmentSaveError && (
                <p role="alert" className="rounded-lg bg-brand-50 p-2 text-xs text-brand-700">
                  {appointmentSaveError}
                </p>
              )}
              {!editingApt && (
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Select Patient</label>
                  <select
                    value={aptPatientId}
                    onChange={(e) => setAptPatientId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  >
                    {roster.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} (Week {p.gestationWeek})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Appointment Title</label>
                <input
                  type="text"
                  value={aptTitle}
                  onChange={(e) => setAptTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={aptDate}
                    onChange={(e) => setAptDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={aptTime}
                    onChange={(e) => setAptTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Ward / Unit</label>
                <select
                  value={aptLocation}
                  onChange={(e) => setAptLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                >
                  {HOSPITAL_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Clinical Instructions & Preparations</label>
                <textarea
                  rows={2}
                  value={aptNotes}
                  onChange={(e) => setAptNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-white border border-ink-200 text-ink-700 hover:bg-ink-50 rounded-lg font-semibold text-xs sm:text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs sm:text-sm cursor-pointer"
                >
                  Save Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
