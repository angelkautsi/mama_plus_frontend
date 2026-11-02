import React, { useState } from 'react';
import { UserRole } from '../../types';
import { CheckCircle2, PhoneCall, Mail, MapPin, HeartPulse, Clock } from 'lucide-react';

interface ContactSectionProps {
  onSignIn: (role?: UserRole) => void;
}

/* Posted-hours / facility data mirrored from the system's facility registry */
const EMERGENCY_HOTLINE = '+254 700 911 001';
const WARD_DIRECT = '+254 700 892 411';
const CONTACT_EMAIL = 'maternity.unit@mamaplus.health';
const FACILITY = 'St. Jude Maternal & Child Health Wing';
const ADDRESS = 'Hospital Hill Rd, Kilimani Sector 4';

const REASONS = [
  'I am a patient — question about my care',
  'I am a nurse / clinician — partnerships',
  'Hospital administration — deployment inquiry',
  'Technical support',
];

export const ContactSection: React.FC<ContactSectionProps> = ({ onSignIn }) => {
  const [fullName, setFullName] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [message, setMessage] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!fullName.trim() || !contactEmail.trim()) {
      setFormError('Please provide your name and an email address we can reach you on.');
      return;
    }
    setSubmitted(true);
  };

  const inputClass =
    'w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow';

  return (
    <section id="contact" className="bg-white border-t border-ink-200 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* ===== Contact information ===== */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Contact us</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
              The maternity ward is listening
            </h2>
            <p className="mt-3 text-sm text-ink-600 leading-relaxed max-w-md">
              Questions about your care, enrolling patients, or bringing MAMA+
              to your facility — the maternity unit team will get back to you
              within one working day.
            </p>

            <div className="mt-8 space-y-3">
              {/* Emergency — the one red accent in the section */}
              <a
                href={`tel:${EMERGENCY_HOTLINE.replace(/\s/g, '')}`}
                className="flex items-start gap-4 p-4 rounded-xl bg-brand-50 border border-brand-200 hover:border-brand-400 transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center shrink-0">
                  <PhoneCall className="w-4.5 h-4.5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-900">24/7 Emergency maternity hotline</p>
                  <p className="text-sm font-semibold text-brand-700 tabular-nums">{EMERGENCY_HOTLINE}</p>
                  <p className="text-[11px] text-ink-500 mt-0.5">
                    For active emergencies, call directly — do not wait for a reply here.
                  </p>
                </div>
              </a>

              <div className="grid sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${WARD_DIRECT.replace(/\s/g, '')}`}
                  className="flex items-start gap-3 p-4 rounded-xl bg-white border border-ink-200 hover:border-ink-300 transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
                    <HeartPulse className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink-900">Ward direct line</p>
                    <p className="text-xs font-semibold text-ink-700 tabular-nums">{WARD_DIRECT}</p>
                    <p className="text-[10px] text-ink-500 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Mon–Sat, 08:00–17:00
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-start gap-3 p-4 rounded-xl bg-white border border-ink-200 hover:border-ink-300 transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink-900">Email the unit</p>
                    <p className="text-xs font-semibold text-ink-700 truncate">{CONTACT_EMAIL}</p>
                    <p className="text-[10px] text-ink-500 mt-0.5">Replies within 1 working day</p>
                  </div>
                </a>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-ink-50 border border-ink-200">
                <span className="w-9 h-9 rounded-lg bg-white text-ink-600 border border-ink-200 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-ink-900">Visit the ward</p>
                  <p className="text-xs text-ink-700">{FACILITY}</p>
                  <p className="text-[11px] text-ink-500">{ADDRESS}</p>
                </div>
              </div>
            </div>
          </div>

          {/* ===== Contact form ===== */}
          <div>
            <div className="rounded-2xl border border-ink-200 bg-ink-50 p-6 sm:p-7">
              {submitted ? (
                <div className="text-center py-10">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink-900">Message received</h3>
                  <p className="mt-2 text-xs text-ink-600 max-w-sm mx-auto leading-relaxed">
                    Thank you, {fullName.trim().split(' ')[0]}. The maternity unit
                    team will get back to you within one working day.
                  </p>
                  <p className="mt-4 text-[11px] text-ink-500">
                    Need care right now? Call the hotline:{' '}
                    <a href={`tel:${EMERGENCY_HOTLINE.replace(/\s/g, '')}`} className="font-bold text-brand-700 underline underline-offset-2">
                      {EMERGENCY_HOTLINE}
                    </a>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-ink-900">Send the ward a message</h3>
                    <p className="text-[11px] text-ink-500 mt-0.5">Every field is treated confidentially.</p>
                  </div>

                  {formError && (
                    <p className="p-3 rounded-lg bg-brand-50 border border-brand-200 text-xs text-brand-800 font-semibold">
                      {formError}
                    </p>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                        Full name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        placeholder="Jane Wanjiru"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={e => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      What is this about?
                    </label>
                    <select
                      value={reason}
                      onChange={e => setReason(e.target.value)}
                      className={inputClass}
                    >
                      {REASONS.map(r => <option key={r}>{r}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Message
                    </label>
                    <textarea
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      rows={4}
                      placeholder="Tell the maternity unit team how we can help…"
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Send message
                  </button>

                  <p className="text-center text-[11px] text-ink-500">
                    Already a patient or staff member?{' '}
                    <button
                      type="button"
                      onClick={() => onSignIn()}
                      className="font-bold text-brand-700 underline underline-offset-2 cursor-pointer"
                    >
                      Sign in to your portal
                    </button>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
