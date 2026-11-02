import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { MotherProfile } from '../../types';
import {
  HeartHandshake,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  UserCheck,
  Edit2,
  Baby,
  Activity,
  Phone,
  ShieldCheck,
  FileText
} from 'lucide-react';

export const PatientManagementModule: React.FC = () => {
  const {
    roster,
    nursesList,
    assignNurseToPatient,
    updateMotherProfile
  } = useMaternalCare();

  const [search, setSearch] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'moderate' | 'low'>('all');
  const [selectedPatient, setSelectedPatient] = useState<MotherProfile | null>(null);
  const [editingGestation, setEditingGestation] = useState<number>(20);
  const [editingRisk, setEditingRisk] = useState<'low' | 'moderate' | 'high'>('low');
  const [editingNurseId, setEditingNurseId] = useState<string>('nurse-01');

  const filteredMothers = roster.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.includes(search) ||
      m.bloodType.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = riskFilter === 'all' || m.riskStatus === riskFilter;
    return matchesSearch && matchesRisk;
  });

  const handleOpenEdit = (p: MotherProfile) => {
    setSelectedPatient(p);
    setEditingGestation(p.gestationWeek);
    setEditingRisk(p.riskStatus);
    setEditingNurseId(p.assignedNurseId);
  };

  const handleSavePatientUpdates = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    const assignedNurse = nursesList.find(n => n.id === editingNurseId);

    updateMotherProfile({
      id: selectedPatient.id,
      gestationWeek: editingGestation,
      riskStatus: editingRisk,
      assignedNurseId: editingNurseId,
      assignedNurseName: assignedNurse?.name,
      assignedFacility: assignedNurse?.facility || selectedPatient.assignedFacility
    });

    assignNurseToPatient(selectedPatient.id, editingNurseId);
    setSelectedPatient(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <HeartHandshake className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900">
              Patient Management (Pregnant Women Roster)
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Module 3
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Centrally view, audit clinical risk statuses, and manage assigned primary care midwives for all registered mothers
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-ink-600 bg-ink-50 px-3.5 py-2 rounded-lg border border-ink-200">
          <span>Total Expectant Mothers: <strong className="text-ink-900 tabular-nums">{roster.length}</strong></span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-xl border border-ink-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search mother by name, phone, blood group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
          />
        </div>

        <div className="flex items-center gap-1 w-full sm:w-auto overflow-x-auto">
          {(['all', 'high', 'moderate', 'low'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRiskFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap border ${
                riskFilter === r
                  ? 'bg-ink-800 text-white border-ink-800'
                  : 'bg-white text-ink-600 border-ink-200 hover:bg-ink-50'
              }`}
            >
              {r === 'all' ? 'All Risk Levels' : `${r} Risk`}
            </button>
          ))}
        </div>
      </div>

      {/* Patient Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMothers.map((patient) => {
          const isPostpartum = patient.postpartumStatus?.isPostpartum;
          const assignedNurse = nursesList.find(n => n.id === patient.assignedNurseId);

          return (
            <div
              key={patient.id}
              className={`bg-white rounded-xl border p-5 shadow-sm space-y-3.5 transition-colors flex flex-col justify-between ${
                patient.riskStatus === 'high'
                  ? 'border-brand-300 bg-brand-50/30'
                  : 'border-ink-200'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-base text-ink-900">{patient.name}</h3>
                    <p className="text-xs text-ink-500">{patient.age} yrs • G{patient.gravida}P{patient.para}</p>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                    patient.riskStatus === 'high'
                      ? 'bg-brand-50 text-brand-700 border-brand-200'
                      : patient.riskStatus === 'moderate'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}>
                    {patient.riskStatus} Risk
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-ink-50 border border-ink-200/70">
                    <span className="text-[10px] uppercase font-bold text-ink-400 block">Gestation</span>
                    <strong className="text-ink-900 tabular-nums">
                      {isPostpartum ? `Postpartum Mo ${patient.postpartumStatus?.monthPostpartum}` : `Week ${patient.gestationWeek}`}
                    </strong>
                    <p className="text-[11px] text-ink-500">EDD: {patient.dueDate}</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-ink-50 border border-ink-200/70">
                    <span className="text-[10px] uppercase font-bold text-ink-400 block">Blood Group</span>
                    <strong className="text-ink-900">{patient.bloodType}</strong>
                    <p className="text-[11px] text-ink-500">Rh Factor Safe</p>
                  </div>
                </div>

                <div className="text-xs space-y-1 bg-ink-50 p-3 rounded-lg border border-ink-200/70">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-400 font-medium">Assigned Midwife:</span>
                    <strong className="text-ink-900">{assignedNurse?.name || patient.assignedNurseName || 'Grace Mwangi, RN'}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-400 font-medium">Facility:</span>
                    <span className="text-ink-700 font-semibold truncate max-w-[170px]">{patient.assignedFacility}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-400 font-medium">Contact:</span>
                    <span className="text-ink-700">{patient.phone}</span>
                  </div>
                </div>

                {patient.medicalConditions.length > 0 && (
                  <p className="text-[11px] text-ink-600">
                    <strong>Monitored:</strong> {patient.medicalConditions.join(', ')}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-ink-200/70 flex items-center justify-between">
                <span className="text-[11px] text-ink-400">Emergency: {patient.emergencyContact.phone}</span>
                <button
                  onClick={() => handleOpenEdit(patient)}
                  className="px-3 py-1.5 bg-white hover:bg-ink-50 text-ink-700 border border-ink-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-ink-500" />
                  <span>Edit Profile</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Patient Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-ink-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink-900">Edit Patient: {selectedPatient.name}</h3>
              <button onClick={() => setSelectedPatient(null)} className="text-ink-400 hover:text-ink-600 text-xl font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSavePatientUpdates} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-ink-700 mb-1">Gestation Week</label>
                <input
                  type="number"
                  min={4}
                  max={42}
                  value={editingGestation}
                  onChange={(e) => setEditingGestation(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Obstetric Risk Classification</label>
                <select
                  value={editingRisk}
                  onChange={(e) => setEditingRisk(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                >
                  <option value="low">Low Risk (Standard Antenatal Care)</option>
                  <option value="moderate">Moderate Risk (Close Surveillance)</option>
                  <option value="high">High Risk (Pre-Eclampsia / Contraction Alert)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Assigned Primary Nurse</label>
                <select
                  value={editingNurseId}
                  onChange={(e) => setEditingNurseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                >
                  {nursesList.map((n) => (
                    <option key={n.id} value={n.id}>{n.name} ({n.facility})</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPatient(null)}
                  className="px-4 py-2 bg-white text-ink-700 border border-ink-200 hover:bg-ink-50 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
