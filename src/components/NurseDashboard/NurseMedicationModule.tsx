import React, { useMemo, useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { MotherProfile } from '../../types';

interface NurseMedicationModuleProps {
  onManagePatientMedications: (patient: MotherProfile) => void;
}

export const NurseMedicationModule: React.FC<NurseMedicationModuleProps> = ({
  onManagePatientMedications,
}) => {
  const { roster, medications } = useMaternalCare();
  const [search, setSearch] = useState('');
  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return roster;
    return roster.filter(patient => patient.name.toLowerCase().includes(query));
  }, [roster, search]);

  const assignedCount = roster.filter(patient =>
    medications.some(medication => medication.patientId === patient.id)
  ).length;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-ink-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-ink-900">Patient medications</h2>
            <p className="mt-1 text-sm text-ink-500">
              Review each assigned patient’s regimen and manage the medications or supplements they need.
            </p>
          </div>
          <div className="rounded-lg bg-ink-50 px-4 py-3 text-sm text-ink-700">
            <strong>{medications.length}</strong> active medication{medications.length === 1 ? '' : 's'} across{' '}
            <strong>{assignedCount}</strong> patient{assignedCount === 1 ? '' : 's'}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <label className="block">
          <span className="sr-only">Search assigned patients</span>
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search assigned patients"
            className="w-full rounded-lg border border-ink-300 bg-white px-4 py-2.5 text-sm text-ink-800 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:max-w-sm"
          />
        </label>

        {filteredPatients.length === 0 ? (
          <p className="rounded-xl border border-dashed border-ink-300 bg-white p-6 text-sm text-ink-500">
            {roster.length === 0
              ? 'No patients are currently assigned to your care.'
              : 'No assigned patients match your search.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredPatients.map(patient => {
              const patientMedications = medications.filter(
                medication => medication.patientId === patient.id
              );
              const totalDoses = patientMedications.reduce(
                (total, medication) => total + medication.takenToday.length,
                0
              );
              const takenDoses = patientMedications.reduce(
                (total, medication) => total + medication.takenToday.filter(Boolean).length,
                0
              );

              return (
                <article key={patient.id} className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-ink-900">{patient.name}</h3>
                      <p className="mt-1 text-xs text-ink-500">
                        {patient.postpartumStatus?.isPostpartum
                          ? 'Postpartum care'
                          : `Pregnancy week ${patient.gestationWeek}`}
                        {' · '}
                        {patientMedications.length} medication{patientMedications.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onManagePatientMedications(patient)}
                      className="rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
                    >
                      {patientMedications.length ? 'Manage regimen' : 'Assign medication'}
                    </button>
                  </div>

                  {patientMedications.length ? (
                    <>
                      <ul className="mt-4 divide-y divide-ink-100">
                        {patientMedications.map(medication => (
                          <li key={medication.id} className="py-3 first:pt-0 last:pb-0">
                            <p className="text-sm font-semibold text-ink-800">
                              {medication.name} <span className="font-normal text-ink-500">· {medication.dosage}</span>
                            </p>
                            <p className="mt-1 text-xs text-ink-500">
                              {medication.frequency} · {medication.timeOfDay.join(', ')}
                            </p>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 border-t border-ink-100 pt-3 text-xs text-ink-500">
                        Today’s adherence: {takenDoses} of {totalDoses} scheduled doses
                      </p>
                    </>
                  ) : (
                    <p className="mt-4 rounded-lg bg-ink-50 p-3 text-xs text-ink-500">
                      No medications have been assigned to this patient.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
