import React, { useMemo, useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { UserRole } from '../../types';
import {
  HeartHandshake,
  Stethoscope,
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Activity,
  RotateCcw,
  ClipboardCheck,
  Baby,
} from 'lucide-react';

interface RoleTab {
  role: UserRole;
  label: string;
  portalName: string;
  description: string;
  icon: React.ElementType;
}

const ROLE_TABS: RoleTab[] = [
  {
    role: 'mother',
    label: 'Patient',
    portalName: 'My Care Portal',
    description: 'Gestation tracking, symptom log, medication reminders and your care team.',
    icon: Baby,
  },
  {
    role: 'nurse',
    label: 'Nurse',
    portalName: 'Clinical Workstation',
    description: 'Patient roster, triage queues, appointment scheduling and live alerts.',
    icon: Stethoscope,
  },
  {
    role: 'admin',
    label: 'Administrator',
    portalName: 'Administration Console',
    description: 'User governance, staff registry, AI knowledge rules and system audit.',
    icon: ShieldCheck,
  },
];

interface LoginScreenProps {
  /** Role preselected from the landing page CTAs */
  initialRole?: UserRole;
  /** Return to the landing page */
  onBack?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ initialRole, onBack }) => {
  const { users, login, setRole, switchPersona, resetDemoData } = useMaternalCare();

  const [activeRole, setActiveRole] = useState<UserRole>(initialRole ?? 'mother');
  const [email, setEmail] = useState<string>(() => {
    const initial = users.find(u => u.role === (initialRole ?? 'mother') && u.status === 'active');
    return initial?.email ?? '';
  });
  const [password, setPassword] = useState<string>('demo1234');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const activeTab = ROLE_TABS.find(t => t.role === activeRole)!;
  const activeAccount = useMemo(
    () => users.find(u => u.role === activeRole && u.status === 'active'),
    [users, activeRole]
  );

  const selectRole = (role: UserRole) => {
    setActiveRole(role);
    setErrorMessage('');
    const account = users.find(u => u.role === role && u.status === 'active');
    if (account) setEmail(account.email);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email.trim()) {
      setErrorMessage('Enter your email address to continue.');
      return;
    }
    const matched = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (matched && matched.role !== activeRole) {
      setErrorMessage(
        `This is the ${activeTab.label} portal. Your account enters the ${matched.role.toUpperCase()} portal when you sign in.`
      );
      return;
    }
    const success = login(email.trim(), password);
    if (!success) {
      setErrorMessage('Invalid credentials or the account has been deactivated by administration.');
    }
  };

  const handleEvaluationMode = () => {
    const admin = users.find(u => u.role === 'admin' && u.status === 'active');
    if (admin) switchPersona(admin.id);
    setRole('evaluation');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* ===== Left brand panel (30% ink structure) ===== */}
      <div className="relative bg-ink-900 text-white lg:w-[46%] flex flex-col p-8 lg:p-14">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-brand-600 flex items-center justify-center shrink-0">
            <HeartHandshake className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight leading-none">MAMA+</p>
            <p className="text-[11px] text-ink-400 mt-1">Hospital Maternal Care System</p>
          </div>
        </div>

        {/* Value proposition */}
        <div className="my-auto py-12 lg:py-0">
          <h1 className="text-3xl lg:text-4xl font-bold leading-tight max-w-md">
            Continuous, evidence-based
            <span className="text-brand-400"> maternal care</span>, from first trimester to postpartum.
          </h1>
          <p className="mt-4 text-sm text-ink-300 max-w-md leading-relaxed">
            One clinical platform connecting expectant mothers with the maternity ward — remote
            gestation monitoring, structured triage, and emergency response.
          </p>

          <ul className="mt-8 space-y-3 text-sm">
            {[
              { icon: Activity, text: 'WHO-aligned ANC schedule and red-flag triage protocols' },
              { icon: ClipboardCheck, text: 'Every mother is assigned a primary care nurse' },
              { icon: ShieldCheck, text: 'Role-based access — each user signs into their own portal' },
            ].map((f, i) => (
              <li key={i} className="flex items-start gap-3 text-ink-200">
                <span className="w-7 h-7 rounded-lg bg-ink-800 flex items-center justify-center shrink-0 text-brand-400">
                  <f.icon className="w-4 h-4" />
                </span>
                <span className="leading-snug pt-1">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Compliance footer */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-ink-400">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            WHO &amp; FIGO aligned
          </span>
          <span>Encrypted records</span>
          <span>Audit-logged AI guidance</span>
        </div>

        {/* Subtle red corner accent (flat) */}
        <div className="absolute top-0 right-0 hidden lg:block w-1.5 h-40 bg-brand-600" aria-hidden="true" />
      </div>

      {/* ===== Right sign-in panel (60% neutral field) ===== */}
      <div className="flex-1 bg-ink-50 flex items-center justify-center p-6 lg:p-10">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-ink-200 shadow-sm p-7 sm:p-9">
            {onBack && (
              <button
                onClick={onBack}
                className="mb-4 flex items-center gap-1.5 text-[11px] font-semibold text-ink-500 hover:text-ink-800 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                Back to overview
              </button>
            )}

            <h2 className="text-xl font-bold text-ink-900">Sign in</h2>
            <p className="mt-1 text-xs text-ink-500">
              Choose your portal — each user signs into the part of the system built for them.
            </p>

            {/* Role selector */}
            <div className="mt-6 grid grid-cols-3 gap-1.5 p-1.5 bg-ink-100 rounded-xl">
              {ROLE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = tab.role === activeRole;
                return (
                  <button
                    key={tab.role}
                    onClick={() => selectRole(tab.role)}
                    className={`flex flex-col items-center gap-1 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-ink-900 shadow-sm'
                        : 'text-ink-500 hover:text-ink-800'
                    }`}
                  >
                    <Icon className={`w-4.5 h-4.5 ${active ? 'text-brand-600' : 'text-ink-400'}`} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Portal summary for the chosen role */}
            <div className="mt-4 p-4 rounded-xl border border-ink-200 bg-ink-50">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-ink-900">{activeTab.portalName}</p>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-full">
                  RBAC protected
                </span>
              </div>
              <p className="mt-1.5 text-xs text-ink-600 leading-relaxed">{activeTab.description}</p>
            </div>

            {errorMessage && (
              <div className="mt-4 p-3 rounded-lg bg-brand-50 border border-brand-200 text-xs text-brand-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brand-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Credentials */}
            <form onSubmit={handleSignIn} className="mt-5 space-y-3.5">
              {activeAccount && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-ink-200">
                  <img
                    src={activeAccount.avatar}
                    alt={activeAccount.name}
                    className="w-9 h-9 rounded-full object-cover border border-ink-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink-900 truncate">{activeAccount.name}</p>
                    <p className="text-[11px] text-ink-500 truncate">Demo staff/patient account · available below</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@hospital.org"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Sign into {activeTab.portalName}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Utility links */}
          <div className="mt-4 flex items-center justify-between text-[11px] text-ink-500">
            <button
              onClick={resetDemoData}
              className="flex items-center gap-1.5 hover:text-ink-800 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset demo data
            </button>
            <button
              onClick={handleEvaluationMode}
              className="hover:text-ink-800 font-semibold underline underline-offset-2 cursor-pointer"
            >
              Study evaluation mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
