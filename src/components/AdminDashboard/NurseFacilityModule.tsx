import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Nurse, HealthcareFacility } from '../../types';
import {
  Stethoscope,
  Building2,
  Plus,
  Phone,
  Bed,
  MapPin,
  Clock,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  Edit2
} from 'lucide-react';
import { confirmAccountCreation } from '../../utils/accountConfirmation';

export const NurseFacilityModule: React.FC = () => {
  const {
    nursesList,
    registerNurse,
    facilities,
    updateFacility,
    roster,
    assignNurseToPatient
  } = useMaternalCare();

  const hospital = facilities[0];

  const [activeSubTab, setActiveSubTab] = useState<'nurses' | 'hospital' | 'assignments'>('nurses');
  const [showNurseModal, setShowNurseModal] = useState<boolean>(false);

  // New Nurse Form State
  const [nurseName, setNurseName] = useState<string>('');
  const [nurseEmail, setNurseEmail] = useState<string>('');
  const [nursePassword, setNursePassword] = useState<string>('');
  const [nurseTitle, setNurseTitle] = useState<string>('Certified Nurse Midwife');
  const [nurseDepartment, setNurseDepartment] = useState<string>('Maternal-Fetal Triage');
  const [nursePhone, setNursePhone] = useState<string>('+254 700 ');
  const [nurseDutyHours, setNurseDutyHours] = useState<string>('07:30 - 19:30 (Day Shift)');

  // Hospital profile edit state (single-hospital model)
  const [profileMessage, setProfileMessage] = useState<string>('');

  // Quick assignment state
  const [selectedPatientId, setSelectedPatientId] = useState<string>(roster[0]?.id || '');
  const [selectedNurseId, setSelectedNurseId] = useState<string>(nursesList[0]?.id || '');

  const [profAddress, setProfAddress] = useState<string>(hospital?.address ?? '');
  const [profHotline, setProfHotline] = useState<string>(hospital?.emergencyHotline ?? '');
  const [profBeds, setProfBeds] = useState<number>(hospital?.maternityBedsAvailable ?? 0);
  const [profNicUnit, setProfNicUnit] = useState<boolean>(hospital?.hasNicUnit ?? false);
  const [profOpen24, setProfOpen24] = useState<boolean>(hospital?.open24Hours ?? true);

  const handleRegisterNurse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nurseName.trim()) return;
    if (nursePassword.length < 8) {
      window.alert('Set an initial password of at least 8 characters.');
      return;
    }
    if (!confirmAccountCreation('nurse', [
      { label: 'Full name', value: nurseName.trim() },
      { label: 'Email', value: nurseEmail.trim() },
      { label: 'Title', value: nurseTitle },
      { label: 'Department', value: nurseDepartment },
      { label: 'Facility', value: hospital?.name ?? 'St. Jude Maternal & Child Health Wing' },
      { label: 'Phone number', value: nursePhone.trim() },
      { label: 'Duty hours', value: nurseDutyHours },
    ])) return;

    await registerNurse({
      name: nurseName.trim(),
      email: nurseEmail.trim(),
      password: nursePassword,
      title: nurseTitle,
      department: nurseDepartment,
      facility: hospital?.name ?? 'St. Jude Maternal & Child Health Wing',
      phone: nursePhone.trim(),
      dutyHours: nurseDutyHours,
      avatar: 'https://images.unsplash.com/photo-1594824813589-7080a2b84c8a?auto=format&fit=crop&q=80&w=256',
      isOnline: true,
    });

    setShowNurseModal(false);
    setNurseName('');
    setNurseEmail('');
    setNursePassword('');
  };

  const handleSaveHospitalProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospital) return;
    updateFacility(hospital.id, {
      address: profAddress.trim(),
      emergencyHotline: profHotline.trim(),
      maternityBedsAvailable: profBeds,
      hasNicUnit: profNicUnit,
      open24Hours: profOpen24,
    });
    setProfileMessage(`Hospital profile saved — beds, hotline and facilities updated for all users.`);
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !selectedNurseId) return;
    assignNurseToPatient(selectedPatientId, selectedNurseId);
    alert('Assigned nurse successfully updated in patient chart.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <Stethoscope className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900">
              Staff &amp; Hospital Management
            </h2>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Register certified nurses, assign primary midwives, and manage this hospital's maternity capacity
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNurseModal(true)}
            className="px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register Nurse</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-ink-200 bg-white px-6 pt-3 rounded-t-xl">
        <button
          onClick={() => setActiveSubTab('nurses')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'nurses'
              ? 'border-ink-800 text-ink-900'
              : 'border-transparent text-ink-500 hover:text-ink-800'
          }`}
        >
          Registered Nurses ({nursesList.length})
        </button>
        <button
          onClick={() => setActiveSubTab('hospital')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'hospital'
              ? 'border-ink-800 text-ink-900'
              : 'border-transparent text-ink-500 hover:text-ink-800'
          }`}
        >
          Hospital Profile &amp; Ward Capacity
        </button>
        <button
          onClick={() => setActiveSubTab('assignments')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'assignments'
              ? 'border-ink-800 text-ink-900'
              : 'border-transparent text-ink-500 hover:text-ink-800'
          }`}
        >
          Patient Nurse Assignment Engine
        </button>
      </div>

      {/* Sub Tab 1: Registered Nurses */}
      {activeSubTab === 'nurses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {nursesList.map((n) => {
            const assignedMothers = roster.filter(p => p.assignedNurseId === n.id);
            return (
              <div key={n.id} className="bg-white rounded-xl border border-ink-200 p-5 shadow-sm space-y-3">
                <div className="flex items-start gap-3.5">
                  <img
                    src={n.avatar || undefined}
                    alt={n.name}
                    className="w-13 h-13 rounded-full object-cover border-2 border-ink-200"
                  />
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-ink-900">{n.name}</h3>
                    <p className="text-xs text-ink-600 font-semibold">{n.title}</p>
                    <p className="text-[11px] text-ink-500">{n.department}</p>
                  </div>
                </div>

                <div className="bg-ink-50 rounded-lg p-3 border border-ink-200/70 space-y-1 text-xs text-ink-600">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-ink-400" />
                    <span>{n.facility}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-ink-400" />
                    <span>Duty: {n.dutyHours}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-ink-400" />
                    <span>{n.phone}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-ink-200/70">
                  <span className="text-ink-500">
                    Active Caseload: <strong className="text-ink-900 tabular-nums">{assignedMothers.length} Mothers</strong>
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {n.isOnline ? 'Online / On Duty' : 'Off Duty'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sub Tab 2: Hospital profile (single hospital) */}
      {activeSubTab === 'hospital' && hospital && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-base text-ink-900">{hospital.name}</h3>
              <p className="text-xs text-ink-500 mt-0.5">
                Single-hospital deployment — this profile is shown on SOS screens,
                appointment slips and emergency passes.
              </p>
            </div>
            <span className="text-[10px] font-bold bg-ink-100 text-ink-700 px-2 py-1 rounded-md border border-ink-200 shrink-0">
              Master record
            </span>
          </div>

          {profileMessage && (
            <p className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
              {profileMessage}
            </p>
          )}

          <form onSubmit={handleSaveHospitalProfile} className="grid sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-ink-700 mb-1">Physical Address</label>
              <input
                type="text"
                value={profAddress}
                onChange={(e) => setProfAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-ink-700 mb-1">24/7 Emergency Hotline</label>
              <input
                type="text"
                value={profHotline}
                onChange={(e) => setProfHotline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-ink-700 mb-1">Maternity Beds (Ward Total)</label>
              <input
                type="number"
                value={profBeds}
                onChange={(e) => setProfBeds(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              />
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-ink-700">Ward facilities</p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profNicUnit}
                  onChange={(e) => setProfNicUnit(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span className="text-xs text-ink-700">Neonatal Intensive Care Unit (NICU)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profOpen24}
                  onChange={(e) => setProfOpen24(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span className="text-xs text-ink-700">Maternity triage open 24 hours</span>
              </label>
            </div>

            <div className="sm:col-span-2 pt-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
              >
                Save hospital profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sub Tab 3: Assignments */}
      {activeSubTab === 'assignments' && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm space-y-5">
          <div>
            <h3 className="font-extrabold text-base text-ink-900">
              Assign / Reassign Primary Midwife to Pregnant Woman
            </h3>
            <p className="text-xs text-ink-500">
              Ensure every pregnant mother has an assigned, dedicated nurse responsible for continuous remote monitoring
            </p>
          </div>

          <form onSubmit={handleAssignSubmit} className="max-w-xl space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold text-ink-700 mb-1">Select Pregnant Woman</label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              >
                {roster.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Week {p.gestationWeek}, Currently: {p.assignedNurseName || 'Unassigned'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-ink-700 mb-1">Select Primary Care Midwife</label>
              <select
                value={selectedNurseId}
                onChange={(e) => setSelectedNurseId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              >
                {nursesList.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.title} - {n.facility})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
            >
              Update Primary Care Assignment
            </button>
          </form>
        </div>
      )}

      {/* Register Nurse Modal */}
      {showNurseModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-ink-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink-900">Register Certified Nurse Midwife</h3>
              <button onClick={() => setShowNurseModal(false)} className="text-ink-400 hover:text-ink-600 text-xl font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleRegisterNurse} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-ink-700 mb-1">Nurse Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Lucy Mwende, RN"
                  value={nurseName}
                  onChange={(e) => setNurseName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Login Email</label>
                <input
                  type="email"
                  value={nurseEmail}
                  onChange={(e) => setNurseEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Initial Password</label>
                <input
                  type="password"
                  value={nursePassword}
                  onChange={(e) => setNursePassword(e.target.value)}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Clinical Department</label>
                <input
                  type="text"
                  value={nurseDepartment}
                  onChange={(e) => setNurseDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Hospital (fixed for this deployment)</label>
                <div className="w-full px-3 py-2 rounded-lg border border-ink-200 bg-ink-50 text-ink-700 font-semibold">
                  {hospital?.name}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Duty Hours</label>
                <input
                  type="text"
                  value={nurseDutyHours}
                  onChange={(e) => setNurseDutyHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Direct Phone Contact</label>
                <input
                  type="text"
                  value={nursePhone}
                  onChange={(e) => setNursePhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNurseModal(false)}
                  className="px-4 py-2 bg-white text-ink-700 border border-ink-200 hover:bg-ink-50 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                >
                  Register & Provision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
