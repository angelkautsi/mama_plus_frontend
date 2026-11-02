import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { MotherProfile } from '../../types';
import {
  FileText,
  Calendar,
  Activity,
  Heart,
  Pill,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Footprints,
  Baby
} from 'lucide-react';

export const NurseMaternalInfoModule: React.FC = () => {
  const {
    mother,
    roster,
    symptoms,
    appointments,
    medications,
    kickSessions
  } = useMaternalCare();

  const [selectedPatientId, setSelectedPatientId] = useState<string>(mother.id);
  const activePatient = roster.find(p => p.id === selectedPatientId) || mother;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900 font-sans">
              Maternal Health Records & Clinical EHR
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Nurse Module 5
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Access complete historical medical records, gestational growth timeline, ultrasound evaluations, and lab test archives
          </p>
        </div>

        {/* Patient Picker */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-ink-600">Select Patient:</span>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-ink-300 text-xs font-semibold bg-white text-ink-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
          >
            {roster.map((p) => (
              <option key={p.id} value={p.id}>{p.name} (Week {p.gestationWeek})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Patient EHR Summary Sheet */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ink-200/70 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-extrabold text-ink-900 font-sans">
                {activePatient.name}
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                activePatient.riskStatus === 'high'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                {activePatient.riskStatus} Risk Profile
              </span>
            </div>
            <p className="text-xs text-ink-500">
              {activePatient.age} yrs • Gravida {activePatient.gravida}, Para {activePatient.para} • Hospital: {activePatient.assignedFacility}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-ink-50 p-2.5 rounded-lg border border-ink-200 text-center text-xs">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500 block">Gestation</span>
              <strong className="text-ink-900 tabular-nums">Week {activePatient.gestationWeek}</strong>
            </div>
            <div className="bg-ink-50 p-2.5 rounded-lg border border-ink-200 text-center text-xs">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500 block">Blood Group</span>
              <strong className="text-ink-900">{activePatient.bloodType}</strong>
            </div>
          </div>
        </div>

        {/* Clinical History Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-ink-50 border border-ink-200 space-y-2">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500 block">Documented Allergies</span>
            <p className="text-ink-800 font-semibold">{activePatient.allergies.join(', ') || 'No known drug allergies'}</p>
          </div>

          <div className="p-4 rounded-lg bg-ink-50 border border-ink-200 space-y-2">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500 block">Monitored Health Conditions</span>
            <p className="text-ink-800 font-semibold">{activePatient.medicalConditions.join(', ') || 'Standard monitoring'}</p>
          </div>

          <div className="p-4 rounded-lg bg-ink-50 border border-ink-200 space-y-2">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500 block">Emergency Contact</span>
            <p className="text-ink-800 font-semibold">{activePatient.emergencyContact.name} ({activePatient.emergencyContact.relationship})</p>
            <p className="text-ink-500 text-[11px] tabular-nums">{activePatient.emergencyContact.phone}</p>
          </div>
        </div>

        {/* Antenatal Ultrasound & Lab History */}
        <div className="space-y-3 pt-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Ultrasound & Laboratory Milestone Records
          </h4>

          <div className="space-y-2.5">
            <div className="p-4 rounded-lg bg-ink-50 border border-ink-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <strong className="text-ink-900 block font-bold">20-Week Fetal Anatomy & Anomaly Ultrasound</strong>
                <p className="text-ink-600 mt-0.5">
                  Fetal biometry within 55th percentile. Normal 4-chamber heart, intact spine, anterior high placenta.
                </p>
              </div>
              <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 shrink-0">
                Normal Scan
              </span>
            </div>

            <div className="p-4 rounded-lg bg-ink-50 border border-ink-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <strong className="text-ink-900 block font-bold">Baseline Antenatal Lab Battery (First Trimester)</strong>
                <p className="text-ink-600 mt-0.5">
                  Hemoglobin: 10.4 g/dL (Mild Gestational Anemia - prescribed daily ferrous sulfate). Blood Group O Rh Positive. HIV/Syphilis non-reactive.
                </p>
              </div>
              <span className="text-[11px] text-ink-700 font-bold bg-white px-2.5 py-1 rounded-md border border-ink-300 shrink-0">
                Lab Complete
              </span>
            </div>
          </div>
        </div>

        {/* Medication Compliance Record */}
        <div className="space-y-3 pt-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Current Prescribed Medication Regimen
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {medications.map((m) => (
              <div key={m.id} className="p-3.5 rounded-lg bg-ink-50 border border-ink-200 text-xs space-y-1">
                <span className="font-bold text-ink-900 block">{m.name}</span>
                <span className="text-[11px] text-ink-500 block">{m.dosage} • {m.frequency}</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 inline-block mt-1">
                  {m.streakDays} Day Streak
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
