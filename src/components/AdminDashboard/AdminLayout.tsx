import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { AdminDashboardHome } from './AdminDashboardHome';
import { UserManagementModule } from './UserManagementModule';
import { NurseFacilityModule } from './NurseFacilityModule';
import { PatientManagementModule } from './PatientManagementModule';
import { ContentManagementModule } from './ContentManagementModule';
import { AiKnowledgeModule } from './AiKnowledgeModule';
import { SystemMonitoringModule } from './SystemMonitoringModule';
import { SidebarNav } from '../ui/kit';
import { NotificationMenu } from '../ui/NotificationMenu';
import { UserMenu } from '../ui/UserMenu';
import { UserAvatar } from '../ui/UserAvatar';
import type { AppNotification } from '../../services/api';
import {
  LayoutDashboard,
  Users,
  Building2,
  HeartHandshake,
  BookOpen,
  Sparkles,
  Activity,
  HeartPulse,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

const MODULE_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Administration dashboard', subtitle: 'Platform-wide governance and operational overview' },
  users: { title: 'User management', subtitle: 'Accounts, roles, permissions and deactivation' },
  nurses_facilities: { title: 'Staff & hospital', subtitle: 'Staff registry and maternity ward capacity' },
  patients: { title: 'Patient management', subtitle: 'Enrolled mothers and nurse assignments' },
  content: { title: 'Content management', subtitle: 'Patient-facing educational and nutrition content' },
  ai_governance: { title: 'AI governance', subtitle: 'Clinical knowledge directives and query audits' },
  monitoring: { title: 'System monitoring', subtitle: 'Live activity logs and compliance reports' },
};

export const AdminLayout: React.FC = () => {
  const { activeAdminModule, setActiveAdminModule, currentUser, logout } = useMaternalCare();

  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const adminModules = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'User management', icon: <Users className="w-4 h-4" /> },
    { id: 'nurses_facilities', label: 'Staff & hospital', icon: <Building2 className="w-4 h-4" /> },
    { id: 'patients', label: 'Patients', icon: <HeartHandshake className="w-4 h-4" /> },
    { id: 'content', label: 'Content library', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'ai_governance', label: 'AI governance', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'monitoring', label: 'System monitoring', icon: <Activity className="w-4 h-4" /> },
  ];

  const header = MODULE_TITLES[activeAdminModule] ?? MODULE_TITLES.dashboard;

  const handleNotificationNavigation = (notification: AppNotification) => {
    if (notification.targetType === 'user') {
      setActiveAdminModule('users');
    } else if (notification.targetType === 'patient') {
      setActiveAdminModule('patients');
    } else {
      setActiveAdminModule('monitoring');
    }
  };

  const renderActiveModule = () => {
    switch (activeAdminModule) {
      case 'dashboard':
        return <AdminDashboardHome onNavigate={setActiveAdminModule} />;
      case 'users':
        return <UserManagementModule />;
      case 'nurses_facilities':
        return <NurseFacilityModule />;
      case 'patients':
        return <PatientManagementModule />;
      case 'content':
        return <ContentManagementModule />;
      case 'ai_governance':
        return <AiKnowledgeModule />;
      case 'monitoring':
        return <SystemMonitoringModule />;
      default:
        return <AdminDashboardHome onNavigate={setActiveAdminModule} />;
    }
  };

  /* Admin uses a LIGHT rail to visually distinguish it from the nurse's dark workstation */
  const brandMark = (
    <div className="flex items-center gap-3 px-5">
      <div className="w-9 h-9 rounded-lg bg-ink-900 flex items-center justify-center shrink-0">
        <HeartPulse className="w-5 h-5 text-brand-400" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-ink-900 leading-none">MAMA+</p>
        <p className="text-[10px] text-ink-500 mt-1 truncate">Administration Console</p>
      </div>
    </div>
  );

  const adminCard = (
    <div className="px-5 py-4 border-t border-ink-200">
      <div className="flex items-center gap-3">
        <UserAvatar
          src={currentUser.avatar}
          name={currentUser.name}
          className="h-8 w-8 border border-ink-200 text-[10px]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-ink-900 truncate">{currentUser.name}</p>
          <p className="text-[10px] text-ink-500 truncate">System Administrator</p>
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
  );

  return (
    <div className="min-h-screen flex bg-ink-50">
      {/* ===== Desktop side rail ===== */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-ink-200 shrink-0 sticky top-0 h-screen justify-between">
        <div className="pt-6">
          {brandMark}
          <div className="mt-7">
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500 px-6 mb-2">
              Governance
            </p>
            <SidebarNav items={adminModules} activeId={activeAdminModule} onSelect={setActiveAdminModule} variant="light" />
          </div>
        </div>
        {adminCard}
      </aside>

      {/* ===== Mobile drawer ===== */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-ink-950/60" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-64 bg-white h-full flex flex-col pt-6 border-r border-ink-200">
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-5 right-4 text-ink-400 hover:text-ink-900 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            {brandMark}
            <div className="mt-7">
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500 px-6 mb-2">
                Governance
              </p>
              <SidebarNav
                items={adminModules}
                activeId={activeAdminModule}
                onSelect={(id) => { setActiveAdminModule(id); setMobileNavOpen(false); }}
                variant="light"
              />
            </div>
            {adminCard}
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
          <div className="flex items-center gap-2">
            <NotificationMenu
              onNavigate={handleNotificationNavigation}
              description="New accounts and patient emergency alerts"
            />
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {renderActiveModule()}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-ink-200 bg-white text-[11px] text-ink-400 flex flex-wrap items-center justify-between gap-2">
          <span>MAMA+ Maternal Care System · Administration console</span>
          <span>Audit-logged · Role-based access enforced</span>
        </footer>
      </div>
    </div>
  );
};
