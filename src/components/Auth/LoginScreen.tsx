import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { UserRole } from '../../types';
import {
  HeartHandshake,
  Stethoscope,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Activity,
  RotateCcw,
  ClipboardCheck,
  Baby,
} from 'lucide-react';
import {
  confirmPasswordReset,
  registerPatient,
  requestPasswordReset,
} from '../../services/api';
import { confirmAccountCreation } from '../../utils/accountConfirmation';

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
  const { users, login, logout, setRole, switchPersona, resetDemoData } = useMaternalCare();

  const [activeRole, setActiveRole] = useState<UserRole>(initialRole ?? 'mother');
  const [email, setEmail] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [patientAge, setPatientAge] = useState<string>('');
  const [patientDueDate, setPatientDueDate] = useState<string>('');
  const [patientGestationWeek, setPatientGestationWeek] = useState<string>('');
  const [patientGravida, setPatientGravida] = useState<string>('');
  const [patientPara, setPatientPara] = useState<string>('');
  const [patientBloodType, setPatientBloodType] = useState<string>('');
  const [patientAllergies, setPatientAllergies] = useState<string>('');
  const [patientConditions, setPatientConditions] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isForgotPassword, setIsForgotPassword] = useState<boolean>(false);
  const [resetToken, setResetToken] = useState<string>(
    () => new URLSearchParams(window.location.search).get('reset_token') || ''
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const activeTab = ROLE_TABS.find(t => t.role === activeRole)!;


  const selectRole = (role: UserRole) => {
    setActiveRole(role);
    setIsRegistering(false);
    setIsForgotPassword(false);
    setErrorMessage('');
    setSuccessMessage('');
  };

    const handleSignIn = async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMessage('');
      setSuccessMessage('');

      if (isForgotPassword) {
        if (!email.trim()) {
          setErrorMessage('Enter the email address associated with your account.');
          return;
        }
        setIsSubmitting(true);
        try {
          const response = await requestPasswordReset(email.trim());
          setSuccessMessage(response.message);
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : 'Unable to request a password reset.');
        } finally {
          setIsSubmitting(false);
        }
        return;
      }

      if (resetToken) {
        if (password.length < 8) {
          setErrorMessage('Your new password must be at least 8 characters.');
          return;
        }
        if (password !== confirmPassword) {
          setErrorMessage('The passwords do not match.');
          return;
        }
        setIsSubmitting(true);
        try {
          const response = await confirmPasswordReset(resetToken, password);
          setSuccessMessage(response.message);
          setResetToken('');
          setPassword('');
          setConfirmPassword('');
          window.history.replaceState({}, '', window.location.pathname);
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : 'Unable to reset your password.');
        } finally {
          setIsSubmitting(false);
        }
        return;
      }

      if (!email.trim()) {
        setErrorMessage(
          isRegistering
            ? 'Enter your email address to continue.'
            : 'Enter your email address or username to continue.'
        );
        return;
      }

      if (isRegistering && username.trim().length < 3) {
        setErrorMessage('Your username must be at least 3 characters.');
        return;
      }

      if (!password.trim()) {
        setErrorMessage('Enter your password to continue.');
        return;
      }

      if (isRegistering && password.length < 8) {
        setErrorMessage('Your password must be at least 8 characters.');
        return;
      }

      if (isRegistering) {
        if (!fullName.trim()) {
          setErrorMessage('Enter the patient’s name as it should appear in their care record.');
          return;
        }

        const confirmed = confirmAccountCreation('mother', [
          { label: 'Full name', value: fullName.trim() },
          { label: 'Username', value: username.trim() },
          { label: 'Email', value: email.trim() },
          { label: 'Phone number', value: patientPhone.trim() },
          { label: 'Age', value: patientAge },
          { label: 'Blood group', value: patientBloodType },
          { label: 'Gestation week', value: patientGestationWeek },
          { label: 'Estimated due date', value: patientDueDate },
          { label: 'Pregnancy number (gravida)', value: patientGravida },
          { label: 'Previous births (para)', value: patientPara },
          { label: 'Allergies', value: patientAllergies },
          { label: 'Medical conditions', value: patientConditions },
        ]);
        if (!confirmed) return;
      }

      setIsSubmitting(true);

      try {
        if (isRegistering) {
          await registerPatient(username.trim(), fullName.trim(), email.trim(), password, {
            phoneNumber: patientPhone.trim() || undefined,
            age: patientAge ? Number(patientAge) : undefined,
            dueDate: patientDueDate || undefined,
            gestationWeek: patientGestationWeek ? Number(patientGestationWeek) : undefined,
            gravida: patientGravida ? Number(patientGravida) : undefined,
            para: patientPara ? Number(patientPara) : undefined,
            bloodType: patientBloodType || undefined,
            allergies: patientAllergies.split(',').map(item => item.trim()).filter(Boolean),
            medicalConditions: patientConditions.split(',').map(item => item.trim()).filter(Boolean),
          });
        }

        const success = await login(email.trim(), password);

        if (!success) {
          setErrorMessage('Unable to sign in. Please check your credentials.');
        }
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Unable to sign in. Please try again.'
        );
      } finally {
        setIsSubmitting(false);
      }
    };

  const handleEvaluationMode = () => {
    logout();

    const admin = users.find(
      u => u.role === 'admin' && u.status === 'active'
    );

    if (admin) {
      switchPersona(admin.id);
      setRole('evaluation');
    }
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

            <h2 className="text-xl font-bold text-ink-900">
              {resetToken
                ? 'Create a new password'
                : isForgotPassword
                ? 'Reset your password'
                : isRegistering
                ? 'Create your patient account'
                : 'Sign in'}
            </h2>
            <p className="mt-1 text-xs text-ink-500">
              {resetToken
                ? 'Choose a new password for your MAMA+ account.'
                : isForgotPassword
                ? 'Enter your account email and we’ll send password reset instructions if an account is registered.'
                : isRegistering
                ? 'Create your patient account and enter the details needed for your care record.'
                : 'Choose your portal — each user signs into the part of the system built for them.'}
            </p>

            {/* Role selector */}
            {!isForgotPassword && !resetToken && <div className="mt-6 grid grid-cols-3 gap-1.5 p-1.5 bg-ink-100 rounded-xl">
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
            </div>}

            {/* Portal summary for the chosen role */}
            {!isForgotPassword && !resetToken && <div className="mt-4 p-4 rounded-xl border border-ink-200 bg-ink-50">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-ink-900">{activeTab.portalName}</p>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-full">
                  RBAC protected
                </span>
              </div>
              <p className="mt-1.5 text-xs text-ink-600 leading-relaxed">{activeTab.description}</p>
            </div>}

            {errorMessage && (
              <div className="mt-4 p-3 rounded-lg bg-brand-50 border border-brand-200 text-xs text-brand-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brand-600" />
                <span>{errorMessage}</span>
              </div>
            )}
            {successMessage && (
              <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                {successMessage}
              </div>
            )}

            {/* Credentials */}
            <form onSubmit={handleSignIn} className="mt-5 space-y-3.5">

              {isRegistering && !isForgotPassword && !resetToken && (
                <>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                    Patient’s full name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    maxLength={150}
                    required
                    placeholder="Name used in the clinical record"
                    className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    minLength={3}
                    maxLength={50}
                    required
                    placeholder="Choose a username"
                    className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Phone number
                    </label>
                    <input
                      type="tel"
                      value={patientPhone}
                      onChange={event => setPatientPhone(event.target.value)}
                      maxLength={20}
                      placeholder="Your contact number"
                      className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Age
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={70}
                      value={patientAge}
                      onChange={event => setPatientAge(event.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Blood group
                    </label>
                    <select
                      value={patientBloodType}
                      onChange={event => setPatientBloodType(event.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    >
                      <option value="">Not provided</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Current pregnancy week
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={45}
                      value={patientGestationWeek}
                      onChange={event => setPatientGestationWeek(event.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Estimated due date
                    </label>
                    <input
                      type="date"
                      value={patientDueDate}
                      onChange={event => setPatientDueDate(event.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Pregnancy number (gravida)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={patientGravida}
                      onChange={event => setPatientGravida(event.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                      Previous births (para)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={patientPara}
                      onChange={event => setPatientPara(event.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                    Allergies
                  </label>
                  <input
                    type="text"
                    value={patientAllergies}
                    onChange={event => setPatientAllergies(event.target.value)}
                    placeholder="Separate multiple allergies with commas; leave blank if unknown"
                    className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                    Medical conditions
                  </label>
                  <input
                    type="text"
                    value={patientConditions}
                    onChange={event => setPatientConditions(event.target.value)}
                    placeholder="Optional; separate multiple conditions with commas"
                    className="w-full px-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  />
                </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                  {isRegistering ? 'Email' : isForgotPassword ? 'Account email' : 'Email or username'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={isRegistering || isForgotPassword ? 'email' : 'text'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={!resetToken}
                    placeholder={
                      isRegistering || isForgotPassword
                        ? 'name@example.com'
                        : 'name@example.com or username'
                    }
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow"
                  />
                </div>
              </div>

              {!isForgotPassword && <div>
                <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                  {resetToken ? 'New password' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    autoComplete={resetToken ? 'new-password' : isRegistering ? 'new-password' : 'current-password'}
                    className="w-full pl-9 pr-11 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(value => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-800"
                  >
                    {showPassword
                      ? <EyeOff className="h-4 w-4" aria-hidden="true" />
                      : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
                {!isRegistering && !resetToken && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(true);
                      setErrorMessage('');
                      setSuccessMessage('');
                    }}
                    className="mt-2 text-xs font-semibold text-brand-700 hover:text-brand-800"
                  >
                    Forgot password?
                  </button>
                )}
              </div>}

              {resetToken && (
                <div>
                  <label className="block text-[11px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">
                    Confirm new password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={event => setConfirmPassword(event.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="w-full pl-9 pr-11 py-2.5 bg-white border border-ink-300 rounded-lg text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-shadow"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(value => !value)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-800"
                    >
                      {showPassword
                        ? <EyeOff className="h-4 w-4" aria-hidden="true" />
                        : <Eye className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting
                  ? resetToken
                    ? 'Updating password...'
                    : isForgotPassword
                    ? 'Sending instructions...'
                    : isRegistering
                    ? 'Creating account...'
                    : 'Signing in...'
                  : resetToken
                  ? 'Set new password'
                  : isForgotPassword
                  ? 'Send reset instructions'
                  : isRegistering
                  ? 'Create patient account'
                  : `Sign into ${activeTab.portalName}`}
                {!isSubmitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {(isForgotPassword || resetToken) && (
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setResetToken('');
                  setPassword('');
                  setConfirmPassword('');
                  setErrorMessage('');
                  setSuccessMessage('');
                  window.history.replaceState({}, '', window.location.pathname);
                }}
                className="mt-4 w-full text-xs font-semibold text-brand-700 hover:text-brand-800"
              >
                Back to sign in
              </button>
            )}

            {activeRole === 'mother' && !isForgotPassword && !resetToken && (
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(current => !current);
                  setErrorMessage('');
                }}
                className="mt-4 w-full text-xs font-semibold text-brand-700 hover:text-brand-800 cursor-pointer"
              >
                {isRegistering ? 'Already registered? Sign in' : 'New patient? Create an account'}
              </button>
            )}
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
