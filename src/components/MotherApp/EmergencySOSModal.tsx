import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  PhoneCall,
  AlertTriangle,
  MapPin,
  Clock,
  Heart,
  ShieldAlert,
  User,
  Activity,
  Bed,
  Phone,
  CheckCircle2,
  X
} from 'lucide-react';

interface EmergencySOSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({ isOpen, onClose }) => {
  const {
    mother,
    nurse,
    facilities,
    triggerEmergencyAlert,
    emergencyAlertActive,
    clearEmergencyAlert
  } = useMaternalCare();

  const [triageNote, setTriageNote] = useState<string>('');
  const [sosSent, setSosSent] = useState<boolean>(emergencyAlertActive);

  if (!isOpen) return null;

  const handleTriggerSOS = () => {
    triggerEmergencyAlert(triageNote);
    setSosSent(true);
  };

  const handleResolveSOS = () => {
    clearEmergencyAlert();
    setSosSent(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-7 shadow-lg border-2 border-brand-500 max-h-[92vh] overflow-y-auto space-y-5 animate-in fade-in zoom-in-95">
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-3 border-b border-brand-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand-700 text-white flex items-center justify-center shrink-0 shadow-sm animate-pulse">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-ink-900">
                  MAMA+ Emergency Assistance
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-800 px-2 py-0.5 rounded-md">
                  Rapid Triage
                </span>
              </div>
              <p className="text-xs text-brand-700 font-medium">
                Immediate clinical dispatch, emergency hotlines, and digital obstetric pass
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-ink-400 hover:text-ink-700 rounded-lg hover:bg-ink-100 text-xl font-bold cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* SOS Trigger Card */}
        <div className={`p-5 rounded-lg border transition-all ${
          sosSent
            ? 'bg-brand-50 border-brand-400 text-brand-900'
            : 'bg-ink-50 border-ink-200'
        }`}>
          {sosSent ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-brand-700 font-bold text-sm sm:text-base">
                <span className="w-3 h-3 rounded-full bg-brand-600 animate-ping" />
                <span>EMERGENCY DISPATCH ACTIVE & NOTIFIED</span>
              </div>
              <p className="text-xs text-ink-700">
                Nurse Grace and St. Jude Maternity Triage have received your location and clinical emergency pass. Stay calm, breathe deeply, and keep your phone line open.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={`tel:${facilities[0].emergencyHotline}`}
                  className="px-4 py-2 bg-brand-700 hover:bg-brand-800 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Hospital Hot-Line: {facilities[0].emergencyHotline}</span>
                </a>
                <button
                  onClick={handleResolveSOS}
                  className="px-3.5 py-2 bg-ink-200 hover:bg-ink-300 text-ink-800 rounded-lg text-xs font-semibold"
                >
                  Clear Emergency Status
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="font-bold text-sm sm:text-base text-ink-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-brand-600" />
                <span>1-Tap SOS Maternal Alert</span>
              </h3>
              <p className="text-xs text-ink-600">
                Tap this button if you have severe bleeding, severe unyielding headache with vision blur, sudden leaking fluid, or acute abdominal pain.
              </p>

              <input
                type="text"
                placeholder="Optional emergency notes: (e.g. bleeding started 10m ago, at home alone)"
                value={triageNote}
                onChange={(e) => setTriageNote(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs text-ink-800"
              />

              <button
                onClick={handleTriggerSOS}
                className="w-full py-3.5 bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <PhoneCall className="w-5 h-5 animate-bounce" />
                <span>ACTIVATE EMERGENCY SOS DISPATCH</span>
              </button>
            </div>
          )}
        </div>

        {/* Emergency Maternal Health Pass (Ready for Paramedics/Triage) */}
        <div className="bg-ink-900 text-white rounded-2xl p-5 shadow-md space-y-3">
          <div className="flex items-center justify-between border-b border-ink-700 pb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Digital Obstetric Emergency Pass
            </span>
            <span className="text-[10px] bg-ink-800 text-ink-300 px-2 py-0.5 rounded-md">
              EHR ID: {mother.id}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-ink-400">Expectant Mother</span>
              <p className="font-bold text-sm text-white mt-0.5">{mother.name}</p>
              <p className="text-[11px] text-ink-300">{mother.age} yrs • G{mother.gravida}P{mother.para}</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-ink-400">Gestation</span>
              <p className="font-bold text-sm text-brand-400 mt-0.5 tabular-nums">Week {mother.gestationWeek}</p>
              <p className="text-[11px] text-ink-300">EDD: {mother.dueDate}</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-ink-400">Blood Type</span>
              <p className="font-bold text-sm text-white mt-0.5">{mother.bloodType}</p>
              <p className="text-[11px] text-ink-300">Rh Compatible</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-ink-400">Allergies & Risks</span>
              <p className="font-bold text-xs text-brand-300 mt-0.5 truncate">{mother.allergies.join(', ')}</p>
              <p className="text-[10px] text-ink-300 truncate">{mother.medicalConditions.join(', ')}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-ink-700/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-ink-300">
              Emergency Contact: <strong>{mother.emergencyContact.name} ({mother.emergencyContact.relationship})</strong> • {mother.emergencyContact.phone}
            </span>
            <a
              href={`tel:${mother.emergencyContact.phone}`}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline"
            >
              Call Contact
            </a>
          </div>
        </div>

        {/* Your hospital — bed availability & direct lines */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-brand-600" />
            <span>Your Hospital — Emergency Lines &amp; Bed Availability</span>
          </h3>

          <div className="space-y-2.5">
            {facilities.map((fac) => (
              <div
                key={fac.id}
                className="p-4 rounded-lg bg-ink-50 border border-ink-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-ink-900 text-sm">{fac.name}</h4>
                    {fac.hasNicUnit && (
                      <span className="bg-ink-200 text-ink-800 text-[10px] font-bold px-1.5 py-0.2 rounded-md">
                        NICU Ready
                      </span>
                    )}
                    {fac.open24Hours && (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-1.5 py-0.2 rounded-md">
                        Open 24h
                      </span>
                    )}
                  </div>
                  <p className="text-ink-500">{fac.address}</p>
                  <div className="flex items-center gap-3 text-ink-600 pt-0.5">
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <Bed className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="tabular-nums">{fac.maternityBedsAvailable} Maternity Beds Open</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-ink-400" />
                      Labour &amp; Delivery triage inside the wing
                    </span>
                  </div>
                </div>

                <a
                  href={`tel:${fac.emergencyHotline}`}
                  className="px-4 py-2.5 bg-brand-700 hover:bg-brand-800 text-white rounded-lg font-semibold flex items-center justify-center gap-1.5 shadow-sm shrink-0 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {fac.emergencyHotline}</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-ink-100 flex items-center justify-between text-xs text-ink-500">
          <span>St. Jude Maternal Emergency Care Triage Protocol</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-ink-100 hover:bg-ink-200 text-ink-700 rounded-lg font-semibold cursor-pointer"
          >
            Close Emergency Screen
          </button>
        </div>
      </div>
    </div>
  );
};
