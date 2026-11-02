import React from 'react';
import { UserRole } from '../../types';
import { ContactSection } from './ContactSection';
import { Footer } from './Footer';
import {
  HeartHandshake,
  Baby,
  Stethoscope,
  ShieldCheck,
  Activity,
  MessageSquare,
  PhoneCall,
  Building2,
  ClipboardCheck,
  Sparkles,
  ArrowRight,
  BellRing,
  Droplets,
  CalendarClock,
  Hospital,
  Lock,
  FileCheck,
} from 'lucide-react';

interface LandingScreenProps {
  onSignIn: (role?: UserRole) => void;
}

const FEATURES = [
  {
    icon: CalendarClock,
    title: 'WHO ANC visit tracker',
    desc: 'Every mother follows the 8-contact WHO antenatal schedule automatically — visits, scans and labs scheduled against her gestation week.',
  },
  {
    icon: Activity,
    title: 'Red-flag symptom triage',
    desc: 'Structured daily symptom logging screens for danger signs like bleeding, swelling and reduced fetal movement, then escalates straight to the ward.',
  },
  {
    icon: Sparkles,
    title: 'Guided, never diagnosed',
    desc: 'An AI maternal companion that gives safe, evidence-based relief guidance — audit-logged and firewall-checked, never a diagnosis.',
  },
  {
    icon: MessageSquare,
    title: 'Direct line to the care team',
    desc: 'Mothers and their assigned nurse midwife stay connected between visits, with a full continuity record inside the hospital system.',
  },
  {
    icon: PhoneCall,
    title: 'Emergency SOS dispatch',
    desc: 'One tap brings the maternity ward to you — the on-call nurse, the 24/7 hotline and your registered emergency contact, with your obstetric passport attached.',
  },
  {
    icon: Building2,
    title: 'Ward bed visibility',
    desc: 'Real-time maternity bed availability and NICU support inside your hospital, so admission is arranged before you even arrive.',
  },
];

const ROLES: Array<{
  role: UserRole;
  label: string;
  cta: string;
  portal: string;
  desc: string;
  icon: React.ElementType;
}> = [
  {
    role: 'mother',
    label: 'Expectant mothers',
    cta: 'Enter as a patient',
    portal: 'My Care Portal',
    desc: 'Understand your pregnancy week by week, log how you feel, keep medications on track, and reach your nurse in seconds.',
    icon: Baby,
  },
  {
    role: 'nurse',
    label: 'Nurse midwives',
    cta: 'Enter as a nurse',
    portal: 'Clinical Workstation',
    desc: 'Manage a full maternity caseload with a live triage queue, risk-stratified roster, WHO scheduling and follow-up messaging.',
    icon: Stethoscope,
  },
  {
    role: 'admin',
    label: 'Administrators',
    cta: 'Enter as an administrator',
    portal: 'Administration Console',
    desc: 'Govern users, staff and the AI knowledge base for this hospital, with a complete audit trail behind every clinical decision.',
    icon: ShieldCheck,
  },
];

export const LandingScreen: React.FC<LandingScreenProps> = ({ onSignIn }) => {
  return (
    <div className="min-h-screen bg-ink-50 flex flex-col">
      {/* ================= Top navigation ================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-ink-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
              <HeartHandshake className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink-900 leading-none">MAMA+</p>
              <p className="text-[10px] text-ink-500 mt-0.5">Hospital Maternal Care System</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-ink-600">
            <a href="#features" className="hover:text-ink-900 transition-colors">Features</a>
            <a href="#roles" className="hover:text-ink-900 transition-colors">For your team</a>
            <a href="#standards" className="hover:text-ink-900 transition-colors">Standards</a>
            <a href="#contact" className="hover:text-ink-900 transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onSignIn()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Sign in
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ================= Hero ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-16 lg:pt-20 grid lg:grid-cols-2 gap-12 items-center flex-1">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ink-100 border border-ink-200 text-[11px] font-bold text-ink-700 uppercase tracking-wider">
            <Hospital className="w-3.5 h-3.5 text-brand-600" />
            A maternity ward, in your pocket
          </span>

          <h1 className="mt-5 text-4xl sm:text-5xl font-bold text-ink-900 leading-[1.1] tracking-tight">
            Companion care for
            <br />
            every <span className="text-brand-600">mother</span>, every week.
          </h1>

          <p className="mt-5 text-sm sm:text-base text-ink-600 leading-relaxed max-w-lg">
            MAMA+ connects expectant mothers with their hospital care team for
            continuous, evidence-based support — from the first ANC visit through
            nine months of postpartum care. Remote monitoring nurses can see, and
            act on what mothers feel, before problems become emergencies.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => onSignIn()}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Sign in to the system
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#features"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white border border-ink-200 hover:bg-ink-100 text-ink-800 text-sm font-semibold transition-colors"
            >
              See how it works
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-ink-500">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Encrypted records
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Role-based access
            </span>
            <span className="flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5" /> Audit-logged guidance
            </span>
          </div>
        </div>

        {/* Product mock — flat recreation of the nurse dashboard */}
        <div className="relative">
          {/* Dark rail + dashboard mock */}
          <div className="flex rounded-2xl border border-ink-200 shadow-lg overflow-hidden bg-white">
            <aside className="w-12 bg-ink-900 py-4 flex flex-col items-center gap-3 shrink-0">
              <span className="w-6 h-6 rounded-md bg-brand-600" />
              <span className="w-6 h-1.5 rounded bg-ink-700" />
              <span className="w-6 h-1.5 rounded bg-ink-700" />
              <span className="w-6 h-1.5 rounded bg-brand-400" />
              <span className="w-6 h-1.5 rounded bg-ink-700" />
              <span className="w-6 h-1.5 rounded bg-ink-700" />
            </aside>

            <div className="flex-1 p-4 sm:p-5 min-w-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">Clinical dashboard</p>
                  <p className="text-sm font-bold text-ink-900">Sister Mwangi · Caseload</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  On duty
                </span>
              </div>

              {/* Stat tiles */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {[
                  { label: 'Patients', value: '6' },
                  { label: 'Awaiting triage', value: '2' },
                  { label: 'Critical', value: '1', tone: true },
                ].map(s => (
                  <div key={s.label} className="rounded-lg border border-ink-200/70 p-2.5">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-ink-400">{s.label}</p>
                    <p className={`mt-1 text-lg font-bold tabular-nums ${s.tone ? 'text-brand-700' : 'text-ink-900'}`}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Risk bars */}
              <div className="mt-4 rounded-lg border border-ink-200/70 p-3">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-ink-400 mb-2.5">Risk distribution</p>
                <div className="flex items-end gap-1.5 h-14">
                  {[
                    { h: '60%', c: 'bg-emerald-500' },
                    { h: '35%', c: 'bg-emerald-500' },
                    { h: '80%', c: 'bg-amber-500' },
                    { h: '25%', c: 'bg-emerald-500' },
                    { h: '95%', c: 'bg-brand-600' },
                    { h: '45%', c: 'bg-emerald-500' },
                    { h: '55%', c: 'bg-amber-500' },
                  ].map((b, i) => (
                    <span key={i} className={`flex-1 rounded-sm ${b.c}`} style={{ height: b.h }} />
                  ))}
                </div>
              </div>

              {/* Alert row */}
              <div className="mt-3 rounded-lg bg-brand-50 border border-brand-200 px-3 py-2.5 flex items-center gap-2.5">
                <BellRing className="w-4 h-4 text-brand-700 shrink-0" />
                <p className="text-[11px] font-semibold text-brand-800 truncate">
                  SOS · Vaginal bleeding dispatched — Wk 31
                </p>
                <span className="ml-auto text-[11px] font-bold text-brand-700 shrink-0">Review →</span>
              </div>

              {/* Queue rows */}
              {[0, 1, 2].map(i => (
                <div key={i} className={`flex items-center gap-2.5 py-2.5 ${i > 0 ? 'border-t border-ink-200/70' : ''}`}>
                  <span className={`w-6 h-6 rounded-md ${i === 0 ? 'bg-brand-100 text-brand-700' : 'bg-ink-100 text-ink-600'} flex items-center justify-center shrink-0`}>
                    {i === 0 ? <Droplets className="w-3 h-3" /> : <ClipboardCheck className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-ink-900 truncate">Symptom log · Gestation wk {14 + i * 7}</p>
                    <p className="text-[9px] text-ink-400">{i === 0 ? 'Severe — review required' : 'Logged this morning'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating patient-side card */}
          <div className="hidden sm:block absolute -bottom-5 -left-4 lg:-left-8 w-52 bg-white rounded-xl border border-ink-200 shadow-lg p-3.5">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-ink-900 text-white flex items-center justify-center shrink-0">
                <Baby className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-ink-900 truncate">Amani · Week 26</p>
                <p className="text-[9px] text-ink-500">Heartburn logged · mild</p>
              </div>
            </div>
            <div className="mt-2.5 h-1.5 rounded-full bg-ink-100 overflow-hidden">
              <div className="h-full w-[37%] rounded-full bg-brand-600" />
            </div>
            <p className="mt-1.5 text-[9px] text-ink-400">Trimester 2 of 3 · ANC visit 4 on track</p>
          </div>
        </div>
      </section>

      {/* ================= Feature grid ================= */}
      <section id="features" className="bg-white border-y border-ink-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">What the system does</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
              Continuous care between appointments
            </h2>
            <p className="mt-3 text-sm text-ink-600 leading-relaxed">
              Most pregnancy complications announce themselves early — through
              symptoms, patterns and missed milestones. MAMA+ keeps mothers,
              nurses and administrators working from the same clinical picture,
              every day.
            </p>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(f => (
              <div
                key={f.title}
                className="group p-5 rounded-xl bg-white border border-ink-200 hover:border-ink-300 hover:shadow-sm transition-all"
              >
                <span className="w-9 h-9 rounded-lg bg-ink-100 text-ink-600 group-hover:bg-brand-50 group-hover:text-brand-600 flex items-center justify-center transition-colors">
                  <f.icon className="w-4.5 h-4.5" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-ink-900">{f.title}</h3>
                <p className="mt-1.5 text-xs text-ink-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= Dark stats band (30% ink) ================= */}
      <section id="standards" className="bg-ink-900 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: CalendarClock, value: '8', label: 'WHO ANC contacts scheduled automatically per pregnancy' },
              { icon: Hospital, value: '9 mo', label: 'Structured postpartum coverage after delivery' },
              { icon: BellRing, value: '< 3 min', label: 'Target time from red-flag log to nurse triage action' },
              { icon: FileCheck, value: '100%', label: 'Of AI guidance audit-logged and firewall-checked' },
            ].map(s => (
              <div key={s.label} className="text-left">
                <span className="w-9 h-9 rounded-lg bg-ink-800 text-brand-400 flex items-center justify-center">
                  <s.icon className="w-4.5 h-4.5" />
                </span>
                <p className="mt-3.5 text-3xl font-bold text-white tabular-nums">{s.value}</p>
                <p className="mt-1.5 text-xs text-ink-400 leading-relaxed">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-ink-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-semibold text-ink-400">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Aligned with WHO Maternal Health Guidelines
            </span>
            <span>FIGO red-flag protocols</span>
            <span>Strict role-based access (RBAC)</span>
            <span>Encrypted tele-triage</span>
          </div>
        </div>
      </section>

      {/* ================= Roles / entry points ================= */}
      <section id="roles" className="scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">One platform, three portals</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
              Built for the entire maternity team
            </h2>
            <p className="mt-3 text-sm text-ink-600 leading-relaxed">
              Each role signs into a purpose-built portal — a mother's companion
              app, a nurse's clinical workstation, and an administrator's
              governance console — with strict permission boundaries between them.
            </p>
          </div>

          <div className="mt-10 grid md:grid-cols-3 gap-4">
            {ROLES.map(r => (
              <div
                key={r.role}
                className={`flex flex-col p-6 rounded-xl border transition-all bg-white ${
                  r.role === 'mother'
                    ? 'border-brand-200 shadow-sm'
                    : 'border-ink-200 hover:border-ink-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    r.role === 'mother' ? 'bg-brand-50 text-brand-600' : 'bg-ink-100 text-ink-600'
                  }`}>
                    <r.icon className="w-5 h-5" />
                  </span>
                  {r.role === 'mother' && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-full">
                      Primary users
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-sm font-bold text-ink-900">{r.label}</h3>
                <p className="text-[11px] font-semibold text-ink-500 mt-0.5">{r.portal}</p>
                <p className="mt-2.5 text-xs text-ink-600 leading-relaxed flex-1">{r.desc}</p>

                <button
                  onClick={() => onSignIn(r.role)}
                  className={`mt-5 flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    r.role === 'mother'
                      ? 'bg-brand-600 hover:bg-brand-700 text-white'
                      : 'bg-white border border-ink-200 hover:bg-ink-100 text-ink-800'
                  }`}
                >
                  {r.cta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= Contact ================= */}
      <ContactSection onSignIn={onSignIn} />

      {/* ================= Footer ================= */}
      <Footer onSignIn={onSignIn} />
    </div>
  );
};
