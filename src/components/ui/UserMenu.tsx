import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { ChevronDown, LogOut, ShieldCheck, Baby, Stethoscope, UserRound } from 'lucide-react';
import { MyProfileDialog } from './MyProfileDialog';
import { UserAvatar } from './UserAvatar';

const ROLE_META = {
  admin: { label: 'Administrator', icon: ShieldCheck, portal: 'Administration Console' },
  nurse: { label: 'Nurse', icon: Stethoscope, portal: 'Clinical Workstation' },
  mother: { label: 'Patient', icon: Baby, portal: 'My Care Portal' },
} as const;

interface UserMenuProps {
  variant?: 'light' | 'dark';
}

/**
 * Always-visible account chip with an account menu, so Sign out
 * and the current portal are obvious on every screen size.
 * "Sign out" returns to the role-selection login screen where the
 * other portals (Patient / Nurse / Administrator) are reachable.
 */
export const UserMenu: React.FC<UserMenuProps> = ({ variant = 'light' }) => {
  const { currentUser, logout } = useMaternalCare();
  const [open, setOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);

  const meta = ROLE_META[currentUser.role];
  const RoleIcon = meta.icon;
  const active = variant === 'dark';

  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Account menu"
        className={`flex items-center gap-2 pl-1.5 pr-2 py-1.5 rounded-lg transition-colors cursor-pointer ${
          active
            ? 'bg-ink-800/60 text-white hover:bg-ink-700 border border-ink-700'
            : 'bg-white text-ink-800 hover:bg-ink-50 border border-ink-200'
        }`}
      >
        <UserAvatar
          src={currentUser.avatar}
          name={currentUser.name}
          className="h-7 w-7 border border-ink-200 text-[10px]"
        />
        <span className="hidden md:block text-left leading-tight">
          <span className={`block text-xs font-bold ${active ? 'text-white' : 'text-ink-900'}`}>
            {currentUser.name.split(' ')[0]}
          </span>
          <span className={`block text-[10px] ${active ? 'text-ink-400' : 'text-ink-500'}`}>
            {meta.label}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''} ${
            active ? 'text-ink-400' : 'text-ink-500'
          }`}
        />
      </button>

      {open && (
        <>
          {/* Click-outside catcher */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          <div
            className={`absolute right-0 top-full mt-2 z-50 w-60 rounded-xl border shadow-lg overflow-hidden ${
              active ? 'bg-white border-ink-700' : 'bg-white border-ink-200'
            }`}
          >
            {/* Account identity */}
            <div className="p-3.5 border-b border-ink-200 flex items-center gap-3">
              <UserAvatar
                src={currentUser.avatar}
                name={currentUser.name}
                className="h-9 w-9 border border-ink-200 text-xs"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-900 truncate">{currentUser.name}</p>
                <p className="text-[11px] text-ink-500 truncate">{currentUser.email}</p>
              </div>
            </div>

            {/* Current portal */}
            <div className="px-3.5 py-2.5 border-b border-ink-200 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center shrink-0">
                <RoleIcon className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-ink-900">{meta.portal}</p>
                <p className="text-[10px] text-ink-500">{meta.label} portal</p>
              </div>
              <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500" aria-label="Signed in" />
            </div>

            {/* Portal switching explanation */}
            <p className="px-3.5 py-2.5 text-[11px] text-ink-500 leading-snug border-b border-ink-200">
              Need the <strong className="text-ink-700">Nurse</strong> or{' '}
              <strong className="text-ink-700">Administration</strong> portal? Sign out and
              choose it on the sign-in screen.
            </p>

            <button
              onClick={() => { setOpen(false); setProfileOpen(true); }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 transition-colors cursor-pointer"
            >
              <UserRound className="w-4 h-4" />
              My Profile
            </button>

            <button
              onClick={() => { setOpen(false); logout(); }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-brand-700 hover:bg-brand-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out — switch portals
            </button>
          </div>
        </>
      )}
      <MyProfileDialog isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
};
