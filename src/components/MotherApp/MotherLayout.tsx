import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { MotherHome } from './MotherHome';
import { GestationTracker } from './GestationTracker';
import { SymptomLogger } from './SymptomLogger';
import { AiMaternalGuide } from './AiMaternalGuide';
import { AppointmentsView } from './AppointmentsView';
import { MedicationTracker } from './MedicationTracker';
import { NutritionView } from './NutritionView';
import { EducationalLibrary } from './EducationalLibrary';
import { NurseChat } from './NurseChat';
import { EmergencySOSModal } from './EmergencySOSModal';
import { SidebarNav } from '../ui/kit';
import { NotificationMenu } from '../ui/NotificationMenu';
import { UserMenu } from '../ui/UserMenu';
import { UserAvatar } from '../ui/UserAvatar';
import {
  Home,
  Footprints,
  Activity,
  Sparkles,
  Calendar,
  Pill,
  Apple,
  BookOpen,
  MessageSquare,
  PhoneCall,
  Plus,
  LogOut,
  Baby,
  Menu,
  X,
} from 'lucide-react';
import type { AppNotification } from '../../services/api';

interface MotherLayoutProps {
  isEmergencyOpen: boolean;
  onOpenEmergency: () => void;
  onCloseEmergency: () => void;
}

export const MotherLayout: React.FC<MotherLayoutProps> = ({
  isEmergencyOpen,
  onOpenEmergency,
  onCloseEmergency
}) => {
  const {
    activeMotherTab,
    setActiveMotherTab,
    mother,
    currentUser,
    nurse,
    emergencyAlertActive,
    logout,
  } = useMaternalCare();

  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const handleNotificationNavigation = (notification: AppNotification) => {
    if (notification.targetType === 'appointment') {
      setActiveMotherTab('appointments');
    } else if (notification.targetType === 'medication') {
      setActiveMotherTab('medications');
    } else if (
      notification.targetType === 'message'
      || notification.type === 'nurse_reply'
    ) {
      setActiveMotherTab('nurse_support');
    }
  };

  const navItems = [
    { id: 'home', label: 'My overview', icon: Home },
    { id: 'gestation', label: 'Pregnancy tracker', icon: Footprints },
    { id: 'symptoms', label: 'Daily symptom log', icon: Activity },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'nutrition', label: 'Nutrition guide', icon: Apple },
    { id: 'ai_companion', label: 'AI companion', icon: Sparkles },
    { id: 'nurse_support', label: 'My nurse', icon: MessageSquare },
    { id: 'library', label: 'Learning library', icon: BookOpen },
  ];

  const renderActiveView = () => {
    switch (activeMotherTab) {
      case 'home':
        return <MotherHome onNavigateTab={setActiveMotherTab} onOpenEmergency={onOpenEmergency} />;
      case 'gestation':
      case 'tracker':
        return <GestationTracker />;
      case 'symptoms':
        return <SymptomLogger onOpenEmergency={onOpenEmergency} onNavigateTab={setActiveMotherTab} />;
      case 'appointments':
        return <AppointmentsView />;
      case 'medications':
        return <MedicationTracker />;
      case 'ai_companion':
      case 'ai_guide':
        return <AiMaternalGuide onNavigateTab={setActiveMotherTab} onOpenEmergency={onOpenEmergency} />;
      case 'nurse_support':
      case 'nurse_chat':
        return <NurseChat onOpenEmergency={onOpenEmergency} />;
      case 'nutrition':
        return <NutritionView />;
      case 'library':
        return <EducationalLibrary />;
      default:
        return <MotherHome onNavigateTab={setActiveMotherTab} onOpenEmergency={onOpenEmergency} />;
    }
  };

  const railItems = navItems.map(n => ({ id: n.id, label: n.label, icon: <n.icon className="w-4 h-4" /> }));

  /* Mobile bottom bar: the five things a mother needs fastest */
  const bottomBarItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'gestation', label: 'Pregnancy', icon: Footprints },
    { id: 'symptoms', label: 'Symptoms', icon: Activity },
    { id: 'ai_companion', label: 'Companion', icon: Sparkles },
    { id: 'nurse_support', label: 'My nurse', icon: MessageSquare },
  ];

  const brandMark = (
    <div className="flex items-center gap-3 px-5">
      <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center shrink-0">
        <Baby className="w-5 h-5 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-ink-900 leading-none">MAMA+</p>
        <p className="text-[10px] text-ink-500 mt-1 truncate">My Care Portal</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ink-50">
      {/* ===== Desktop side rail — soft and personal, not clinical dark ===== */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-ink-200 shrink-0 sticky top-0 h-screen justify-between">
        <div className="pt-6">
          {brandMark}

          {/* Personal context card */}
          <div className="mx-4 mt-6 p-3.5 rounded-xl bg-ink-50 border border-ink-200">
            <div className="flex items-center gap-2.5">
              <UserAvatar
                src={currentUser.avatar}
                name={mother.name}
                className="h-9 w-9 border border-ink-200 text-xs"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-900 truncate">{mother.name}</p>
                <p className="text-[11px] text-ink-500">
                  {mother.postpartumStatus?.isPostpartum
                    ? `Postpartum month ${mother.postpartumStatus.monthPostpartum}`
                    : `Week ${mother.gestationWeek} · Due ${mother.dueDate}`}
                </p>
              </div>
              <span className="ml-auto shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-ink-100 text-ink-600">
                {mother.riskStatus}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <SidebarNav items={railItems} activeId={activeMotherTab} onSelect={setActiveMotherTab} variant="light" />
          </div>

          {/* Quick log action — the most common daily task */}
          <div className="px-5 mt-4">
            <button
              onClick={() => { setActiveMotherTab('symptoms'); }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Log a symptom
            </button>
          </div>
        </div>

        {/* Care team + sign out */}
        <div className="px-5 py-4 border-t border-ink-200">
          <div className="flex items-center gap-2.5">
            <span className="relative shrink-0">
              <img
                src={nurse.avatar || undefined}
                alt={nurse.name}
                className="w-8 h-8 rounded-full object-cover border border-ink-200"
              />
              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${nurse.isOnline ? 'bg-emerald-500' : 'bg-ink-400'}`} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-900 truncate">{nurse.name}</p>
              <p className="text-[10px] text-ink-500 truncate">
                {nurse.isOnline ? 'Your nurse is online' : 'Offline · will reply soon'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-ink-100 hover:bg-ink-200 text-xs font-semibold text-ink-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ===== Mobile drawer ===== */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col">
          <div className="absolute inset-0 bg-ink-950/60" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-72 bg-white h-full flex flex-col pt-6 border-r border-ink-200 overflow-y-auto">
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-5 right-4 text-ink-400 hover:text-ink-900 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            {brandMark}
            <div className="mt-6">
              <SidebarNav
                items={railItems}
                activeId={activeMotherTab}
                onSelect={(id) => { setActiveMotherTab(id); setMobileNavOpen(false); }}
                variant="light"
              />
            </div>
            <div className="mt-auto px-5 py-4 border-t border-ink-200">
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-ink-100 hover:bg-ink-200 text-xs font-semibold text-ink-700 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ===== Main column ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-ink-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-ink-500 hover:bg-ink-100 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 lg:hidden flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shrink-0">
                <Baby className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink-900 leading-none">MAMA+</p>
                <p className="text-[10px] text-ink-500 mt-0.5 truncate">
                  Week {mother.gestationWeek} · {mother.name.split(' ')[0]}
                </p>
              </div>
            </div>
          </div>

          {/* Account menu + Emergency SOS — SOS always visible, always flat solid red */}
          <div className="relative flex items-center gap-2 shrink-0">
            <NotificationMenu
              onNavigate={handleNotificationNavigation}
              description="Appointment reminders, medication reminders, and nurse replies"
            />
            <UserMenu />
            <button
              onClick={onOpenEmergency}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer ${
                emergencyAlertActive
                  ? 'bg-brand-900 ring-2 ring-brand-200 animate-pulse'
                  : 'bg-brand-700 hover:bg-brand-800'
              }`}
            >
              <PhoneCall className="w-4 h-4" />
              {emergencyAlertActive ? 'SOS ACTIVE' : 'SOS'}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-5 sm:py-8 pb-24 lg:pb-8">
          {renderActiveView()}
        </main>

        {/* Mobile bottom navigation — large, calm touch targets */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-ink-200 px-2 py-2 flex items-center justify-around">
          {bottomBarItems.map(item => {
            const active = activeMotherTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMotherTab(item.id)}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                  active ? 'text-brand-700 bg-brand-50' : 'text-ink-500'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <footer className="hidden lg:block border-t border-ink-200 bg-white px-10 py-4 text-[11px] text-ink-400 flex flex-wrap items-center justify-between gap-2">
          <span>MAMA+ Maternal Care System. Every mother is cared for. WHO &amp; FIGO aligned.</span>
        </footer>
      </div>

      <EmergencySOSModal isOpen={isEmergencyOpen} onClose={onCloseEmergency} />
    </div>
  );
};
