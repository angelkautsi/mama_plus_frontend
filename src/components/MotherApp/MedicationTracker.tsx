import React from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { Medication } from '../../types';
import {
  Pill,
  CheckCircle2,
  Flame,
  ShieldCheck,
  Info
} from 'lucide-react';

export const MedicationTracker: React.FC = () => {
  const {
    medications,
    toggleMedicationDose
  } = useMaternalCare();

  const totalDosesToday = medications.reduce((acc, m) => acc + m.takenToday.length, 0);
  const takenDosesToday = medications.reduce((acc, m) => acc + m.takenToday.filter(Boolean).length, 0);
  const adherencePercent = totalDosesToday > 0 ? Math.round((takenDosesToday / totalDosesToday) * 100) : 0;
  const bestStreak = Math.max(...medications.map(m => m.streakDays), 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-ink-900">
                Prenatal Medications & Supplements
              </h1>
              <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full">
                Adherence Tracker
              </span>
            </div>
            <p className="text-xs text-ink-500">
              Essential vitamins, iron, and folic acid for placental growth and maternal vitality
            </p>
          </div>
        </div>

        <p className="max-w-xs text-right text-xs text-ink-500">
          Your nurse manages your prescribed medications and supplements. You can mark each scheduled dose as taken.
        </p>
      </div>

      {/* Adherence & Streak Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-ink-500 font-medium">Longest Streak</span>
            <p className="text-2xl font-bold text-ink-900 font-mono tabular-nums">
              {bestStreak} Days
            </p>
            <span className="text-[11px] text-ink-400 font-bold">Consistent Nutrition</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-ink-500 font-medium">Today's Adherence</span>
            <p className="text-2xl font-bold text-ink-900 font-mono tabular-nums">
              {takenDosesToday} / {totalDosesToday} Doses
            </p>
            <span className="text-[11px] text-ink-500 font-bold tabular-nums">{adherencePercent}% Complete</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-ink-500 font-medium">Care Team Updates</span>
            <p className="text-sm font-bold text-ink-900 mt-1">
              Dose tracking
            </p>
            <span className="text-[11px] text-emerald-700 font-semibold">Your nurse manages this regimen</span>
          </div>
        </div>
      </div>

      {/* Medications List */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm space-y-4">
        <h2 className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider">
          Today's Scheduled Regimen
        </h2>

        <div className="space-y-3">
          {medications.length === 0 ? (
            <p className="rounded-lg border border-dashed border-ink-300 p-5 text-sm text-ink-500">
              No medications or supplements have been assigned yet. Your nurse can add them to your care plan.
            </p>
          ) : medications.map((med) => (
            <div
              key={med.id}
              className="p-5 rounded-lg bg-ink-50 border border-ink-200/80 hover:border-ink-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-ink-900">{med.name}</h3>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-ink-200 text-ink-800">
                    {med.dosage}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Category {med.safetyCategory}
                  </span>
                </div>

                <p className="text-xs text-ink-600">
                  <strong>Frequency:</strong> {med.frequency}
                </p>
                <p className="text-xs text-ink-500">
                  <strong>Clinical Purpose:</strong> {med.purpose}
                </p>

                <div className="flex items-center gap-2 pt-1 text-[11px] text-ink-400">
                  <Flame className="w-3.5 h-3.5 text-ink-400" />
                  <span>Streak: <strong>{med.streakDays} days</strong></span>
                </div>
              </div>

              {/* Doses Buttons */}
              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <span className="text-xs font-semibold text-ink-600">Mark Dose Taken:</span>
                <div className="flex flex-wrap gap-2">
                  {med.timeOfDay.map((timeStr, doseIdx) => {
                    const isTaken = med.takenToday[doseIdx];
                    return (
                      <button
                        key={doseIdx}
                        onClick={() => toggleMedicationDose(med.id, doseIdx)}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                          isTaken
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white text-ink-700 border border-ink-300 hover:border-emerald-500'
                        }`}
                      >
                        <span>{timeStr}</span>
                        {isTaken && <span className="text-[10px] uppercase font-bold">(Taken)</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clinical Evidence Tips for Prenatal Supplements */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-amber-600" />
          <h3 className="font-bold text-ink-900 text-sm sm:text-base">
            Essential Evidence-Based Supplementation Rules
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-amber-900">
          <div className="bg-white p-3.5 rounded-lg border border-amber-200/70">
            <strong className="block text-amber-800 mb-1">
              1. Never Take Iron and Calcium Together:
            </strong>
            <p className="text-ink-700">
              Calcium binds competitively to the intestinal transport receptors, decreasing elemental iron absorption by up to 50%. Always separate your iron and calcium tablets by at least 2 hours.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-amber-200/70">
            <strong className="block text-amber-800 mb-1">
              2. Pair Iron with Vitamin C:
            </strong>
            <p className="text-ink-700">
              Taking your iron with citrus juice (orange, lemon water) converts ferric iron into ferrous form, significantly increasing bioavailability and reducing gastrointestinal side effects.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-amber-200/70">
            <strong className="block text-amber-800 mb-1">
              3. Avoid Tea & Coffee at Meal Times:
            </strong>
            <p className="text-ink-700">
              Polyphenols and tannins present in black tea and coffee severely inhibit iron absorption. Wait at least 1 hour after meals or supplements before enjoying a cup.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-amber-200/70">
            <strong className="block text-amber-800 mb-1">
              4. Folic Acid Consistency:
            </strong>
            <p className="text-ink-700">
              Folic acid is essential for rapid DNA replication and fetal neural tube protection throughout pregnancy, as well as preventing megaloblastic maternal anemia.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
