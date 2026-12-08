import React, { useEffect, useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Medication, MotherProfile } from '../../types';
import {
  User,
  Heart,
  Calendar,
  Activity,
  Pill,
  Footprints,
  Phone,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  X,
  FileText,
  Send,
  Clock,
  Plus,
  Pencil,
  X as CloseIcon
} from 'lucide-react';

type MedicationForm = Pick<
  Medication,
  'name' | 'dosage' | 'frequency' | 'timeOfDay' | 'purpose' | 'safetyCategory'
>;

const EMPTY_MEDICATION: MedicationForm = {
  name: '',
  dosage: '',
  frequency: 'Once daily',
  timeOfDay: ['08:00 AM'],
  purpose: '',
  safetyCategory: 'B',
};

interface PatientDetailModalProps {
  patient: MotherProfile | null;
  initialTab?: 'symptoms' | 'vitals' | 'medications' | 'notes';
  onClose: () => void;
  onOpenChat: (patientId: string) => void;
}

export const PatientDetailModal: React.FC<PatientDetailModalProps> = ({
  patient,
  initialTab = 'symptoms',
  onClose,
  onOpenChat,
}) => {
  const {
    symptoms,
    medications,
    kickSessions,
    appointments,
    nurseReviewSymptom,
    nurseSendPatientMessage,
    nurseUpdatePatientProfile,
    nurseAddMedication,
    nurseUpdateMedication,
  } = useMaternalCare();

  const [nurseNote, setNurseNote] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'symptoms' | 'vitals' | 'medications' | 'notes'>('symptoms');
  const [medicationForm, setMedicationForm] = useState<MedicationForm>(EMPTY_MEDICATION);
  const [editingMedicationId, setEditingMedicationId] = useState<string | null>(null);
  const [medicationError, setMedicationError] = useState<string>('');
  const [clinicalDetailsError, setClinicalDetailsError] = useState<string>('');
  const [isSavingClinicalDetails, setIsSavingClinicalDetails] = useState<boolean>(false);
  const [bloodType, setBloodType] = useState<string>('');
  const [allergies, setAllergies] = useState<string>('');
  const [medicalConditions, setMedicalConditions] = useState<string>('');
  const [patientAge, setPatientAge] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');

  useEffect(() => {
    if (!patient) return;
    setActiveTab(initialTab);
    setBloodType(patient.bloodType);
    setAllergies(patient.allergies.join(', '));
    setMedicalConditions(patient.medicalConditions.join(', '));
    setPatientAge(patient.age ? String(patient.age) : '');
    setDueDate(patient.dueDate);
    setClinicalDetailsError('');
  }, [patient, initialTab]);

  if (!patient) return null;

  const patientMedications = medications.filter(
    medication => medication.patientId === patient.id
  );

  const handleSaveClinicalDetails = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSavingClinicalDetails(true);
    setClinicalDetailsError('');
    try {
      await nurseUpdatePatientProfile(patient.id, {
        bloodType: bloodType.trim(),
        allergies: allergies.split(',').map(item => item.trim()).filter(Boolean),
        medicalConditions: medicalConditions.split(',').map(item => item.trim()).filter(Boolean),
        age: patientAge ? Number(patientAge) : undefined,
        dueDate: dueDate || undefined,
      });
    } catch (error) {
      setClinicalDetailsError(
        error instanceof Error ? error.message : 'Unable to save patient details.'
      );
    } finally {
      setIsSavingClinicalDetails(false);
    }
  };

  const resetMedicationForm = () => {
    setMedicationForm(EMPTY_MEDICATION);
    setEditingMedicationId(null);
    setMedicationError('');
  };

  const handleSaveMedication = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!medicationForm.timeOfDay.length || medicationForm.timeOfDay.some(time => !time.trim())) {
      setMedicationError('Enter at least one reminder time.');
      return;
    }

    try {
      if (editingMedicationId) {
        await nurseUpdateMedication(editingMedicationId, medicationForm);
      } else {
        await nurseAddMedication(patient.id, medicationForm);
      }
      resetMedicationForm();
    } catch (error) {
      setMedicationError(
        error instanceof Error ? error.message : 'Unable to save the medication.'
      );
    }
  };

  const startEditingMedication = (medication: Medication) => {
    setEditingMedicationId(medication.id);
    setMedicationForm({
      name: medication.name,
      dosage: medication.dosage,
      frequency: medication.frequency,
      timeOfDay: medication.timeOfDay,
      purpose: medication.purpose,
      safetyCategory: medication.safetyCategory,
    });
    setMedicationError('');
  };

  const handleSendFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nurseNote.trim()) return;

    nurseSendPatientMessage(patient.id, nurseNote.trim(), false);
    setNurseNote('');
    alert(`Clinical note and message successfully dispatched to ${patient.name}.`);
  };

  const totalDosesToday = patientMedications.reduce((acc, m) => acc + m.takenToday.length, 0);
  const takenDosesToday = patientMedications.reduce((acc, m) => acc + m.takenToday.filter(Boolean).length, 0);
  const adherenceRate = totalDosesToday > 0 ? Math.round((takenDosesToday / totalDosesToday) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 bg-ink-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-3xl w-full p-6 sm:p-8 shadow-xl border border-ink-200 max-h-[92vh] overflow-y-auto space-y-6 animate-in fade-in">
        {/* Header Profile Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-ink-200 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-ink-100 text-ink-700 flex items-center justify-center font-black text-xl">
              {patient.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-ink-900 font-sans">
                  {patient.name}
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase ${
                  patient.riskStatus === 'high'
                    ? 'bg-brand-50 text-brand-700 border border-brand-200'
                    : patient.riskStatus === 'moderate'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}>
                  {patient.riskStatus} Risk
                </span>
              </div>
              <p className="text-xs text-ink-500">
                EHR ID: {patient.id} • Assigned Facility: {patient.assignedFacility}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenChat(patient.id)}
              className="px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Direct Chat</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-ink-400 hover:text-ink-700 rounded-lg hover:bg-ink-100 text-xl font-bold cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Clinical Obstetric Passport Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-ink-50 rounded-lg p-4 border border-ink-200 text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500">Gestation / EDD</span>
            <p className="font-extrabold text-ink-900 text-sm mt-0.5 tabular-nums">Week {patient.gestationWeek}</p>
            <p className="text-[11px] text-ink-500 tabular-nums">Due {patient.dueDate}</p>
          </div>

          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500">Obstetric History</span>
            <p className="font-extrabold text-ink-900 text-sm mt-0.5 tabular-nums">Gravida {patient.gravida}, Para {patient.para}</p>
            <p className="text-[11px] text-ink-500 tabular-nums">{patient.age} yrs old</p>
          </div>

          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500">Blood & Rh Factor</span>
            <p className="font-extrabold text-ink-900 text-sm mt-0.5">{patient.bloodType}</p>
            <p className="text-[11px] text-ink-500">Antibody Screen Clear</p>
          </div>

          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500">Emergency Contact</span>
            <p className="font-bold text-ink-900 mt-0.5 truncate">{patient.emergencyContact.name}</p>
            <p className="text-[11px] text-ink-500 truncate tabular-nums">{patient.emergencyContact.phone}</p>
          </div>
        </div>

        {/* Medical Conditions & Allergies */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <span className="font-bold text-amber-700 uppercase tracking-wide text-[10px] block mb-1">
              Monitored Complications / Risk Factors:
            </span>
            <p className="text-ink-800">{patient.medicalConditions.join(', ') || 'Standard low-risk profile'}</p>
          </div>

          <div className="p-3 rounded-lg bg-brand-50 border border-brand-200">
            <span className="font-bold text-brand-700 uppercase tracking-wide text-[10px] block mb-1">
              Documented Allergies:
            </span>
            <p className="text-ink-800">{patient.allergies.join(', ') || 'No known drug allergies'}</p>
          </div>
        </div>

        <form
          onSubmit={handleSaveClinicalDetails}
          className="space-y-3 rounded-lg border border-ink-200 bg-white p-4"
        >
          <div>
            <h3 className="text-sm font-bold text-ink-900">Clinical details</h3>
            <p className="mt-1 text-[11px] text-ink-500">
              Record verified patient information for the care team.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-ink-700">
              Blood group
              <select
                value={bloodType}
                onChange={event => setBloodType(event.target.value)}
                className="mt-1 w-full rounded-lg border border-ink-300 bg-white px-3 py-2 font-normal"
              >
                <option value="">Not recorded</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-ink-700">
              Age
              <input
                type="number"
                min={10}
                max={70}
                value={patientAge}
                onChange={event => setPatientAge(event.target.value)}
                className="mt-1 w-full rounded-lg border border-ink-300 px-3 py-2 font-normal"
              />
            </label>
            <div className="text-xs font-semibold text-ink-700">
              Pregnancy week
              <p className="mt-1 rounded-lg border border-ink-200 bg-ink-50 px-3 py-2 font-normal text-ink-800">
                Week {patient.gestationWeek} · calculated automatically
              </p>
            </div>
            <label className="text-xs font-semibold text-ink-700">
              Estimated due date
              <input
                type="date"
                value={dueDate}
                onChange={event => setDueDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-ink-300 px-3 py-2 font-normal"
              />
            </label>
            <label className="text-xs font-semibold text-ink-700 sm:col-span-2">
              Allergies
              <input
                type="text"
                value={allergies}
                onChange={event => setAllergies(event.target.value)}
                placeholder="Separate multiple entries with commas"
                className="mt-1 w-full rounded-lg border border-ink-300 px-3 py-2 font-normal"
              />
            </label>
            <label className="text-xs font-semibold text-ink-700 sm:col-span-2">
              Medical conditions
              <input
                type="text"
                value={medicalConditions}
                onChange={event => setMedicalConditions(event.target.value)}
                placeholder="Separate multiple entries with commas"
                className="mt-1 w-full rounded-lg border border-ink-300 px-3 py-2 font-normal"
              />
            </label>
          </div>
          {clinicalDetailsError && (
            <p role="alert" className="text-xs text-brand-700">{clinicalDetailsError}</p>
          )}
          <button
            type="submit"
            disabled={isSavingClinicalDetails}
            className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSavingClinicalDetails ? 'Saving details…' : 'Save clinical details'}
          </button>
        </form>

        {/* Chart Subtabs */}
        <div className="flex border-b border-ink-200">
          <button
            onClick={() => setActiveTab('symptoms')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'symptoms'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-800'
            }`}
          >
            Symptom Logs ({symptoms.length})
          </button>
          <button
            onClick={() => setActiveTab('vitals')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'vitals'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-800'
            }`}
          >
            Fetal Kicks & Contractions
          </button>
          <button
            onClick={() => setActiveTab('medications')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'medications'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-800'
            }`}
          >
            Prenatal Meds Adherence ({adherenceRate}%)
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'notes'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-800'
            }`}
          >
            Clinical Care Plan & Direct Note
          </button>
        </div>

        {/* Tab 1: Symptoms Log History */}
        {activeTab === 'symptoms' && (
          <div className="space-y-3 max-h-[360px] overflow-y-auto">
            {symptoms.map((sym) => (
              <div key={sym.id} className="p-4 rounded-lg bg-ink-50 border border-ink-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-ink-900">{sym.symptomName}</span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold capitalize ${
                    sym.severity === 'severe'
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : sym.severity === 'moderate'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {sym.severity}
                  </span>
                </div>
                <p className="text-ink-500 text-[11px] tabular-nums">{sym.timestamp} • Week {sym.gestationWeek}</p>
                {sym.notes && <p className="text-ink-700 italic">"{sym.notes}"</p>}

                {sym.reviewedByNurse ? (
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px]">
                    <strong>Nurse Endorsement:</strong> {sym.nurseReviewNote}
                  </div>
                ) : (
                  <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                    Pending Nurse Clinical Review
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Fetal Kicks */}
        {activeTab === 'vitals' && (
          <div className="space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Fetal Movement Count Sessions
            </h3>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {kickSessions.map((session) => (
                <div key={session.id} className="p-3.5 rounded-lg bg-ink-50 border border-ink-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Footprints className="w-4 h-4 text-ink-500" />
                    <span className="font-bold text-ink-900 tabular-nums">
                      {session.kickCount} kicks in {session.durationMinutes} mins
                    </span>
                  </div>
                  <span className="text-ink-500 text-[11px] tabular-nums">{session.date} at {session.startTime}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Medications Adherence */}
        {activeTab === 'medications' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-ink-50 border border-ink-200 text-ink-800 text-xs">
              <span>Overall Adherence Compliance:</span>
              <strong className="text-base font-mono tabular-nums">{adherenceRate}%</strong>
            </div>

            <div className="space-y-2">
              {patientMedications.map((m) => (
                <div key={m.id} className="p-3.5 rounded-lg bg-ink-50 border border-ink-200 text-xs flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-ink-900">{m.name}</h4>
                    <p className="text-[11px] text-ink-500">{m.dosage} • {m.frequency}</p>
                    <p className="text-[11px] text-ink-500">Reminders: {m.timeOfDay.join(', ')}</p>
                  </div>
                  <div className="flex items-center gap-2 text-right">
                    <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      {m.streakDays} Day Streak
                    </span>
                    <button
                      type="button"
                      onClick={() => startEditingMedication(m)}
                      className="p-2 rounded-lg border border-ink-200 bg-white hover:bg-ink-100 text-ink-700"
                      aria-label={`Edit ${m.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {patientMedications.length === 0 && (
              <p className="text-xs text-ink-500">No medications have been assigned to this patient.</p>
            )}

            <form onSubmit={handleSaveMedication} className="p-4 rounded-lg border border-ink-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-ink-900">
                  {editingMedicationId ? 'Change medication or supplement' : 'Assign medication or supplement'}
                </h3>
                {editingMedicationId && (
                  <button
                    type="button"
                    onClick={resetMedicationForm}
                    className="p-1 text-ink-500 hover:text-ink-900"
                    aria-label="Cancel medication edit"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  value={medicationForm.name}
                  onChange={event => setMedicationForm(prev => ({ ...prev, name: event.target.value }))}
                  placeholder="Medication / supplement name"
                  required
                  maxLength={150}
                  className="px-3 py-2 rounded-lg border border-ink-300 text-xs"
                />
                <input
                  value={medicationForm.dosage}
                  onChange={event => setMedicationForm(prev => ({ ...prev, dosage: event.target.value }))}
                  placeholder="Dosage"
                  required
                  maxLength={100}
                  className="px-3 py-2 rounded-lg border border-ink-300 text-xs"
                />
                <input
                  value={medicationForm.frequency}
                  onChange={event => setMedicationForm(prev => ({ ...prev, frequency: event.target.value }))}
                  placeholder="Frequency"
                  required
                  maxLength={100}
                  className="px-3 py-2 rounded-lg border border-ink-300 text-xs"
                />
                <input
                  value={medicationForm.timeOfDay.join(', ')}
                  onChange={event => setMedicationForm(prev => ({
                    ...prev,
                    timeOfDay: event.target.value.split(',').map(time => time.trim()),
                  }))}
                  placeholder="Reminder times (comma separated)"
                  required
                  className="px-3 py-2 rounded-lg border border-ink-300 text-xs"
                />
                <input
                  value={medicationForm.purpose}
                  onChange={event => setMedicationForm(prev => ({ ...prev, purpose: event.target.value }))}
                  placeholder="Purpose / instructions"
                  maxLength={500}
                  className="px-3 py-2 rounded-lg border border-ink-300 text-xs"
                />
                <select
                  value={medicationForm.safetyCategory}
                  onChange={event => setMedicationForm(prev => ({
                    ...prev,
                    safetyCategory: event.target.value as MedicationForm['safetyCategory'],
                  }))}
                  className="px-3 py-2 rounded-lg border border-ink-300 bg-white text-xs"
                >
                  <option value="A">Safety category A</option>
                  <option value="B">Safety category B</option>
                  <option value="C">Safety category C</option>
                </select>
              </div>
              <div className="sm:col-span-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
                <strong>Legacy FDA pregnancy letter categories</strong> (replaced by
                narrative labeling in 2015; verify the current product label and
                facility guidance):
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  <li><strong>A:</strong> Human studies found no increased fetal risk.</li>
                  <li><strong>B:</strong> No risk found in animal studies, but adequate human studies are lacking (or animal findings were not confirmed in human studies).</li>
                  <li><strong>C:</strong> Risk cannot be ruled out; animal findings or limited evidence mean use only when the clinician judges the benefit outweighs potential risk.</li>
                </ul>
                These letters do not replace medication-specific assessment, allergy checks, or an authorized prescriber’s judgement.
              </div>
              {medicationError && (
                <p role="alert" className="text-xs text-brand-700">{medicationError}</p>
              )}
              <button
                type="submit"
                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                {editingMedicationId ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {editingMedicationId ? 'Save medication changes' : 'Assign medication'}
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: Clinical Note Composer */}
        {activeTab === 'notes' && (
          <form onSubmit={handleSendFollowUp} className="space-y-3">
            <label className="block text-[11px] font-semibold text-ink-700 uppercase tracking-wider">
              Send Priority Clinical Follow-up Note to {patient.name}:
            </label>
            <textarea
              rows={3}
              value={nurseNote}
              onChange={(e) => setNurseNote(e.target.value)}
              placeholder="e.g. Please remember to fast 8 hours prior to your gestational diabetes screening on Monday. Continue your iron tablets with fresh fruit."
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-ink-300 bg-white text-ink-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              required
            />
            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Note to Mother's App</span>
              </button>
            </div>
          </form>
        )}

        <div className="pt-3 border-t border-ink-200/70 flex items-center justify-between text-xs text-ink-500">
          <span>St. Jude Electronic Maternal Health Record</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-ink-50 border border-ink-200 text-ink-700 rounded-lg font-semibold cursor-pointer"
          >
            Close Chart
          </button>
        </div>
      </div>
    </div>
  );
};
