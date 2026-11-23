import React, { useState } from 'react';
import { MaternalCareProvider, useMaternalCare } from './context/MaternalCareContext';
import { LandingScreen } from './components/Marketing/LandingScreen';
import { LoginScreen } from './components/Auth/LoginScreen';
import { MotherLayout } from './components/MotherApp/MotherLayout';
import { NursePortalLayout } from './components/NurseDashboard/NursePortalLayout';
import { AdminLayout } from './components/AdminDashboard/AdminLayout';
import { EvaluationDashboard } from './components/EvaluationSuite/EvaluationDashboard';
import { EmergencySOSModal } from './components/MotherApp/EmergencySOSModal';
import { LogOut, ShieldCheck } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    role,
    currentUser,
    isAuthenticated,
    canAccessRole,
    setRole,
    logout,
  } = useMaternalCare();

  const [isEmergencyOpen, setIsEmergencyOpen] = useState<boolean>(false);
  // The landing page is the first view for signed-out visitors
  const [showLanding, setShowLanding] = useState<boolean>(
    () => !new URLSearchParams(window.location.search).has('reset_token')
  );
  const [loginRole, setLoginRole] = useState<'mother' | 'nurse' | 'admin' | undefined>(undefined);

  /* ---------------- Unauthenticated: landing page + sign-in ---------------- */
  if (!isAuthenticated) {
    return showLanding ? (
      <LandingScreen
        onSignIn={(role) => {
          setLoginRole(role);
          setShowLanding(false);
        }}
      />
    ) : (
      <LoginScreen
        initialRole={loginRole}
        onBack={() => { setShowLanding(true); setLoginRole(undefined); }}
      />
    );
  }

  /* ---------------- Evaluation workspace (study mode) ---------------- */
  if (role === 'evaluation') {
    return (
      <div className="min-h-screen bg-ink-50">
        <header className="sticky top-0 z-40 bg-ink-900 text-white h-14 flex items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold leading-none">MAMA+ Evaluation Suite</p>
              <p className="text-[10px] text-ink-400 mt-0.5">Usability study workspace</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-ink-800 hover:bg-ink-700 text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Exit study
          </button>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <EvaluationDashboard />
        </main>
      </div>
    );
  }

  /* ---------------- Role-Based Access Control gate ---------------- */
  const isAuthorized = canAccessRole(role as 'mother' | 'nurse' | 'admin');

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-ink-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl border border-ink-200 shadow-sm p-8 space-y-5">
            <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink-900">Restricted portal</h2>
              <p className="mt-1.5 text-xs text-ink-600 leading-relaxed">
                <strong>{currentUser.name}</strong> ({currentUser.role.toUpperCase()}) is not
                authorized to access the <strong>{role.toUpperCase()}</strong> portal. Each role
                signs into its own part of the system.
              </p>
            </div>
            <div className="text-left text-xs text-ink-600 bg-ink-50 border border-ink-200 rounded-lg p-4 space-y-1.5">
              <p className="font-bold text-ink-900">Access policy</p>
              <p>• Patients — personal maternal care portal only</p>
              <p>• Nurses — clinical workstation for assigned patients</p>
              <p>• Administrators — system oversight, all portals</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setRole(currentUser.role)}
                className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Go to my portal
              </button>
              <button
                onClick={logout}
                className="flex-1 py-2.5 bg-white border border-ink-200 hover:bg-ink-50 text-ink-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- Role portals ---------------- */
  let portal: React.ReactNode;
  if (role === 'mother') {
    portal = (
      <MotherLayout
        isEmergencyOpen={isEmergencyOpen}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
        onCloseEmergency={() => setIsEmergencyOpen(false)}
      />
    );
  } else if (role === 'nurse') {
    portal = <NursePortalLayout />;
  } else {
    portal = <AdminLayout />;
  }

  return (
    <>
      {portal}
      {/* Global emergency modal (patient portal usage) */}
      <EmergencySOSModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
      />
    </>
  );
};

export default function App() {
  return (
    <MaternalCareProvider>
      <AppContent />
    </MaternalCareProvider>
  );
}
