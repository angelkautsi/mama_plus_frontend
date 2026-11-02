import React from 'react';
import { UserRole } from '../../types';
import { HeartHandshake, PhoneCall, Mail, MapPin } from 'lucide-react';

interface FooterProps {
  onSignIn: (role?: UserRole) => void;
}

const EMERGENCY_HOTLINE = '+254 700 911 001';
const WARD_DIRECT = '+254 700 892 411';
const CONTACT_EMAIL = 'maternity.unit@mamaplus.health';
const FACILITY = 'St. Jude Maternal & Child Health Wing';
const ADDRESS = 'Hospital Hill Rd, Kilimani Sector 4';

export const Footer: React.FC<FooterProps> = ({ onSignIn }) => {
  const year = new Date().getFullYear();

  const systemLinks: Array<{ label: string; href: string }> = [
    { label: 'Features', href: '#features' },
    { label: 'Standards & protocols', href: '#standards' },
    { label: 'Contact the ward', href: '#contact' },
  ];

  const portalLinks: Array<{ label: string; desc: string; role: UserRole }> = [
    { label: 'Patient portal', desc: 'Mothers & postpartum care', role: 'mother' },
    { label: 'Nurse portal', desc: 'Clinical workstation', role: 'nurse' },
    { label: 'Administrator portal', desc: 'System governance', role: 'admin' },
  ];

  return (
    <footer className="bg-ink-900 text-white">
      {/* ===== Emergency strip ===== */}
      <div className="bg-brand-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="text-xs font-semibold text-white flex items-center gap-2">
            <PhoneCall className="w-4 h-4" />
            Maternity emergency, 24/7 — never wait in silence.
          </p>
          <a
            href={`tel:${EMERGENCY_HOTLINE.replace(/\s/g, '')}`}
            className="text-sm font-bold text-white tabular-nums underline underline-offset-4 decoration-white/40 hover:decoration-white"
          >
            {EMERGENCY_HOTLINE}
          </a>
        </div>
      </div>

      {/* ===== Main footer ===== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand column */}
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold leading-none">MAMA+</p>
              <p className="text-[10px] text-ink-400 mt-1">Hospital Maternal Care System</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-ink-400 leading-relaxed">
            Continuous, evidence-based care for mothers — from the first antenatal
            visit through nine months of postpartum, connected across the maternity
            ward.
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {['WHO aligned', 'FIGO protocols', 'Encrypted records'].map(chip => (
              <span
                key={chip}
                className="text-[10px] font-semibold px-2 py-1 rounded-full bg-ink-800 text-ink-300"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>

        {/* System links */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">System</p>
          <ul className="mt-4 space-y-2.5">
            {systemLinks.map(link => (
              <li key={link.label}>
                <a href={link.href} className="text-xs text-ink-300 hover:text-white transition-colors">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <button
                onClick={() => onSignIn()}
                className="text-xs text-ink-300 hover:text-white transition-colors cursor-pointer"
              >
                Sign in
              </button>
            </li>
          </ul>
        </div>

        {/* Portals */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">Portals</p>
          <ul className="mt-4 space-y-3">
            {portalLinks.map(link => (
              <li key={link.label}>
                <button
                  onClick={() => onSignIn(link.role)}
                  className="group cursor-pointer text-left"
                >
                  <p className="text-xs font-semibold text-ink-200 group-hover:text-white transition-colors">
                    {link.label}
                  </p>
                  <p className="text-[10px] text-ink-500">{link.desc}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">Contact</p>
          <ul className="mt-4 space-y-2.5 text-xs text-ink-300">
            <li>
              <a href={`tel:${WARD_DIRECT.replace(/\s/g, '')}`} className="flex items-start gap-2.5 hover:text-white transition-colors">
                <PhoneCall className="w-3.5 h-3.5 text-ink-500 shrink-0 mt-0.5" />
                <span>Ward line <span className="tabular-nums">{WARD_DIRECT}</span></span>
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-start gap-2.5 hover:text-white transition-colors">
                <Mail className="w-3.5 h-3.5 text-ink-500 shrink-0 mt-0.5" />
                <span className="break-all">{CONTACT_EMAIL}</span>
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-3.5 h-3.5 text-ink-500 shrink-0 mt-0.5" />
              <div>
                <p>{FACILITY}</p>
                <p className="text-[11px] text-ink-500">{ADDRESS}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* ===== Legal bar ===== */}
      <div className="border-t border-ink-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <p className="text-[11px] text-ink-500">
            © {year} MAMA+ Hospital Maternal Care System · St. Jude Maternal &amp; Child Health Wing
          </p>
          <p className="text-[11px] text-ink-600 max-w-xl leading-relaxed">
            Clinical notice: guidance in this system is informational and
            safety-screened — it is never a diagnosis. In an emergency, always
            call the hotline or visit the ward.
          </p>
        </div>
      </div>
    </footer>
  );
};
