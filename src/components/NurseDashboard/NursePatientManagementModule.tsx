import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { MotherProfile } from '../../types';
import { UserAvatar } from '../ui/UserAvatar';
import {
  HeartHandshake,
  Search,
  Filter,
  User,
  Activity,
  Calendar,
  Phone,
  Eye,
  MessageSquare,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

interface NursePatientManagementModuleProps {
  onSelectPatientChart: (patient: MotherProfile) => void;
  onOpenChat: (patientId: string) => void;
}

export const NursePatientManagementModule: React.FC<NursePatientManagementModuleProps> = ({
  onSelectPatientChart,
  onOpenChat
}) => {
  const {
    roster,
    nurse,
    symptoms,
    medications
  } = useMaternalCare();

  const [search, setSearch] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'moderate' | 'low'>('all');

  const filtered = roster.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search) ||
      p.bloodType.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = riskFilter === 'all' || p.riskStatus === riskFilter;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <User className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900 font-sans">
              Assigned Patient Management
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Nurse Module 1
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            View assigned expectant and postpartum mothers, vital maternal history, and obstetric risk classifications
          </p>
        </div>

        <div className="text-xs font-bold text-ink-700 bg-ink-50 px-4 py-2 rounded-lg border border-ink-200">
          Primary Nurse: {nurse.name} ({nurse.facility})
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-xl border border-ink-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search patient by name, phone, or blood group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-ink-300 text-ink-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none bg-white"
          />
        </div>

        <div className="flex items-center gap-1 w-full sm:w-auto overflow-x-auto">
          {(['all', 'high', 'moderate', 'low'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRiskFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all whitespace-nowrap ${
                riskFilter === r
                  ? 'bg-brand-600 text-white'
                  : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
              }`}
            >
              {r === 'all' ? 'All Patients' : `${r} Risk`}
            </button>
          ))}
        </div>
      </div>

      {/* Patients Roster Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((patient) => {
          const isPostpartum = patient.postpartumStatus?.isPostpartum;
          const patientSymptoms = symptoms.filter(s => s.gestationWeek === patient.gestationWeek);

          return (
            <div
              key={patient.id}
              className={`bg-white rounded-xl border p-5 shadow-sm space-y-3.5 transition-all flex flex-col justify-between ${
                patient.riskStatus === 'high'
                  ? 'border-brand-500 ring-1 ring-brand-100'
                  : 'border-ink-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      src={patient.avatar}
                      name={patient.name}
                      className="h-10 w-10 border border-ink-200 text-xs"
                    />
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-base text-ink-900">{patient.name}</h3>
                      <p className="text-xs text-ink-500">
                        Age {patient.age} • Gravida {patient.gravida}, Para {patient.para}
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    patient.riskStatus === 'high'
                      ? 'bg-brand-100 text-brand-800'
                      : patient.riskStatus === 'moderate'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {patient.riskStatus} Risk
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-ink-50 border border-ink-100">
                    <span className="text-[11px] uppercase tracking-wider text-ink-500 font-semibold block">Gestation</span>
                    <strong className="text-ink-900 tabular-nums">
                      {isPostpartum ? `Postpartum Mo ${patient.postpartumStatus?.monthPostpartum}` : `Week ${patient.gestationWeek}`}
                    </strong>
                    <span className="text-[11px] text-ink-500 block">EDD: <span className="tabular-nums">{patient.dueDate}</span></span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-ink-50 border border-ink-100">
                    <span className="text-[11px] uppercase tracking-wider text-ink-500 font-semibold block">Blood Type</span>
                    <strong className="text-ink-900">{patient.bloodType}</strong>
                    <span className="text-[11px] text-ink-500 block">Allergies: {patient.allergies[0] || 'None'}</span>
                  </div>
                </div>

                <div className="bg-ink-50 rounded-lg p-3 border border-ink-100 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-ink-500">Phone:</span>
                    <strong className="text-ink-800 tabular-nums">{patient.phone}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-500">Emergency:</span>
                    <span className="text-ink-700 tabular-nums">{patient.emergencyContact.name} ({patient.emergencyContact.phone})</span>
                  </div>
                </div>

                {patient.medicalConditions.length > 0 && (
                  <p className="text-[11px] text-ink-600">
                    <strong>Clinical Note:</strong> {patient.medicalConditions.join(', ')}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-ink-200/70 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectPatientChart(patient)}
                  className="flex-1 py-2 bg-white border border-ink-200 hover:bg-ink-50 text-ink-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5 text-ink-500" />
                  <span>View Chart</span>
                </button>

                <button
                  onClick={() => onOpenChat(patient.id)}
                  className="flex-1 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Direct Chat</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
