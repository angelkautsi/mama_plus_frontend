import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { MotherProfile } from '../../types';
import { NurseDashboardHome } from './NurseDashboardHome';
import { NursePatientManagementModule } from './NursePatientManagementModule';
import { NurseAppointmentModule } from './NurseAppointmentModule';
import { NurseSymptomMonitoringModule } from './NurseSymptomMonitoringModule';
import { NurseCommunicationModule } from './NurseCommunicationModule';
import { NurseMaternalInfoModule } from './NurseMaternalInfoModule';
import { NurseAlertsModule } from './NurseAlertsModule';
import { NurseMedicationModule } from './NurseMedicationModule';
import { PatientDetailModal } from './PatientDetailModal';
import { SidebarNav } from '../ui/kit';
import { NotificationMenu } from '../ui/NotificationMenu';
import { UserMenu } from '../ui/UserMenu';
import { UserAvatar } from '../ui/UserAvatar';
import type { AppNotification } from '../../services/api';
import {
  LayoutDashboard,
  Users,
  Calendar,
  ClipboardList,
  MessageSquare,
  FileText,
  Bell,
  Pill,
  HeartHandshake,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

const MODULE_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Clinical dashboard', subtitle: 'Live overview of your assigned maternity caseload' },
  patients: { title: 'Patient roster', subtitle: 'Mothers under your care with risk stratification' },
  medications: { title: 'Patient medications', subtitle: 'Review and manage medications for your assigned patients' },
  appointments: { title: 'Appointments', subtitle: 'WHO ANC schedule management and clinic bookings' },
  symptoms: { title: 'Symptom triage', subtitle: 'Review and respond to logged patient symptoms' },
  communication: { title: 'Follow-up messaging', subtitle: 'Direct communication with patients' },
  maternal_info: { title: 'Maternal history', subtitle: 'Obstetric records and clinical history' },
  alerts: { title: 'Alerts & triage', subtitle: 'Critical escalations requiring action' },
};

export const NursePortalLayout: React.FC = () => {
  const {
    activeNurseModule,
    setActiveNurseModule,
    setSelectedPatientId,
    nurseAlerts,
    symptoms,
    nurse,
    currentUser,
    logout,
  } = useMaternalCare();

  const [selectedPatientForModal, setSelectedPatientForModal] = useState<MotherProfile | null>(null);
  const [patientChartInitialTab, setPatientChartInitialTab] = useState<
    'symptoms' | 'vitals' | 'medications' | 'notes'
  >('symptoms');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const pendingAlertsCount = nurseAlerts.filter(a => !a.isResolved).length;
  const pendingSymptomsCount = symptoms.filter(s => !s.reviewedByNurse).length;

  const modules = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, badge: null, alert: false },
    { id: 'patients', label: 'Patients', icon: <Users className="w-4 h-4" />, badge: null, alert: false },
    { id: 'medications', label: 'Medications', icon: <Pill className="w-4 h-4" />, badge: null, alert: false },
    { id: 'appointments', label: 'Appointments', icon: <Calendar className="w-4 h-4" />, badge: null, alert: false },
    { id: 'symptoms', label: 'Symptom triage', icon: <ClipboardList className="w-4 h-4" />, badge: pendingSymptomsCount, alert: false },
    { id: 'communication', label: 'Messaging', icon: <MessageSquare className="w-4 h-4" />, badge: null, alert: false },
    { id: 'maternal_info', label: 'Maternal history', icon: <FileText className="w-4 h-4" />, badge: null, alert: false },
    { id: 'alerts', label: 'Alerts', icon: <Bell className="w-4 h-4" />, badge: pendingAlertsCount, alert: pendingAlertsCount > 0 },
  ];

  const header = MODULE_TITLES[activeNurseModule] ?? MODULE_TITLES.dashboard;

  const handleOpenChat = (patientId: string) => {
    setSelectedPatientId(patientId);
    setActiveNurseModule('communication');
  };

  const handleNotificationNavigation = (notification: AppNotification) => {
    if (notification.targetType === 'patient' && notification.targetId !== null) {
      setSelectedPatientId(`patient-${notification.targetId}`);
    }
    if (notification.type === 'symptom_report') {
      setActiveNurseModule('symptoms');
    } else if (notification.type === 'emergency_alert') {
      setActiveNurseModule('alerts');
    } else if (
      notification.type === 'mother_message'
      || notification.targetType === 'message'
    ) {
      setActiveNurseModule('communication');
    } else if (notification.type === 'patient_assigned') {
      setActiveNurseModule('patients');
    }
  };

  const handleOpenPatientChart = (patient: MotherProfile) => {
    setPatientChartInitialTab('symptoms');
    setSelectedPatientForModal(patient);
  };

  const renderActiveModule = () => {
    switch (activeNurseModule) {
      case 'dashboard':
        return <NurseDashboardHome onNavigate={setActiveNurseModule} />;
      case 'patients':
        return (
          <NursePatientManagementModule
            onSelectPatientChart={handleOpenPatientChart}
            onOpenChat={handleOpenChat}
          />
        );
      case 'medications':
        return (
          <NurseMedicationModule
            onManagePatientMedications={(patient) => {
              setPatientChartInitialTab('medications');
              setSelectedPatientForModal(patient);
            }}
          />
        );
      case 'appointments':
        return <NurseAppointmentModule />;
      case 'symptoms':
        return <NurseSymptomMonitoringModule onOpenChat={handleOpenChat} />;
      case 'communication':
        return <NurseCommunicationModule />;
      case 'maternal_info':
        return <NurseMaternalInfoModule />;
      case 'alerts':
        return (
          <NurseAlertsModule
            onOpenChat={handleOpenChat}
            onOpenPatientChart={() => {
              setSelectedPatientForModal(null);
              setActiveNurseModule('maternal_info');
            }}
          />
        );
      default:
        return <NurseDashboardHome onNavigate={setActiveNurseModule} />;
    }
  };

  const navItems = modules.map(m => ({ id: m.id, label: m.label, icon: m.icon, badge: m.badge, alert: m.alert }));

  /* Compact brand mark reused in both rails */
  const brandMark = (
    <div className="flex items-center gap-3 px-5">
      <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center shrink-0">
        <HeartHandshake className="w-5 h-5 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-white leading-none">MAMA+</p>
        <p className="text-[10px] text-ink-400 mt-1 truncate">Clinical Workstation</p>
      </div>
    </div>
  );

  const nurseCard = (
    <div className="px-5 py-4 border-t border-ink-800">
      <div className="flex items-center gap-3">
        <UserAvatar
          src={currentUser.avatar}
          name={currentUser.name}
          className="h-8 w-8 border border-ink-700 text-[10px]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-white truncate">{nurse.name}</p>
          <p className="text-[10px] text-ink-400 truncate">{nurse.department}</p>
        </div>
      </div>
      <button
        onClick={logout}
        className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-ink-800 hover:bg-ink-700 text-xs font-semibold text-ink-200 transition-colors cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        Sign out
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ink-50">
      {/* ===== Desktop side rail (30% ink structure) ===== */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-ink-900 shrink-0 sticky top-0 h-screen justify-between">
        <div className="pt-6">
          {brandMark}
          <div className="mt-7">
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500 px-6 mb-2">
              Case management
            </p>
            <SidebarNav items={navItems} activeId={activeNurseModule} onSelect={setActiveNurseModule} variant="dark" />
          </div>
        </div>
        {nurseCard}
      </aside>

      {/* ===== Mobile drawer ===== */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-ink-950/60" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-64 bg-ink-900 h-full flex flex-col pt-6">
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-5 right-4 text-ink-400 hover:text-white cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            {brandMark}
            <div className="mt-7">
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500 px-6 mb-2">
                Case management
              </p>
              <SidebarNav
                items={navItems}
                activeId={activeNurseModule}
                onSelect={(id) => { setActiveNurseModule(id); setMobileNavOpen(false); }}
                variant="dark"
              />
            </div>
            {nurseCard}
          </aside>
        </div>
      )}

      {/* ===== Main column ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-ink-200 flex items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-ink-500 hover:bg-ink-100 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-ink-900 truncate leading-tight">{header.title}</h2>
              <p className="text-[11px] text-ink-500 truncate hidden sm:block">{header.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <NotificationMenu
              onNavigate={handleNotificationNavigation}
              description="Patient messages, symptoms, assignments, and emergency alerts"
            />
            {pendingAlertsCount > 0 && (
              <button
                onClick={() => setActiveNurseModule('alerts')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold hover:bg-brand-100 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                {pendingAlertsCount}
              </button>
            )}
            <span className="hidden xl:flex items-center gap-1.5 text-xs text-ink-500 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              On duty · {nurse.dutyHours}
            </span>
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {renderActiveModule()}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-ink-200 bg-white text-[11px] text-ink-400 flex flex-wrap items-center justify-between gap-2">
          <span>MAMA+ Maternal Care System · {nurse.facility}</span>
          <span>WHO & FIGO aligned · Encrypted clinical records</span>
        </footer>
      </div>

      <PatientDetailModal
        patient={selectedPatientForModal}
        initialTab={patientChartInitialTab}
        onClose={() => setSelectedPatientForModal(null)}
        onOpenChat={handleOpenChat}
      />
    </div>
  );
};
