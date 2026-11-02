import React from 'react';

/* ============================================================
   MAMA+ shared UI kit
   Flat clinical surfaces built on the 60/30/10 system:
   ink = neutral field / structure, brand = the single red accent,
   semantic tones only for clinical status.
   ============================================================ */

export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

const toneChip: Record<Tone, string> = {
  neutral: 'bg-ink-100 text-ink-700 border-ink-200',
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-brand-50 text-brand-700 border-brand-200',
};

const toneIcon: Record<Tone, string> = {
  neutral: 'bg-ink-100 text-ink-600',
  brand: 'bg-brand-50 text-brand-600',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-brand-100 text-brand-700',
};

const toneBar: Record<Tone, string> = {
  neutral: 'bg-ink-400',
  brand: 'bg-brand-600',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-brand-700',
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

/** Flat white surface. The default container across all portals. */
export const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <section className={`rounded-xl bg-white border border-ink-200/70 shadow-sm ${className}`}>
    {children}
  </section>
);

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, subtitle, action, className = '' }) => (
  <div className={`flex items-start justify-between gap-4 px-5 pt-4 pb-3 ${className}`}>
    <div className="min-w-0">
      <h3 className="text-sm font-bold text-ink-900 truncate">{title}</h3>
      {subtitle && <p className="text-xs text-ink-500 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  tone?: Tone;
  hint?: string;
  onClick?: () => void;
}

/** KPI tile — ink number, muted label, red only when the meaning is urgent. */
export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, tone = 'neutral', hint, onClick }) => (
  <Card
    className={`p-5 flex flex-col justify-between ${onClick ? 'cursor-pointer hover:border-ink-300 transition-colors' : ''}`}
  >
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      className="min-w-full"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-ink-500 uppercase tracking-wider">{label}</span>
        {icon && (
          <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${toneIcon[tone]}`}>
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 text-3xl font-bold text-ink-900 tabular-nums leading-none">{value}</div>
      {hint && <div className="mt-2 text-xs text-ink-500">{hint}</div>}
    </div>
  </Card>
);

interface BadgeProps {
  tone?: Tone;
  children: React.ReactNode;
  solid?: boolean;
  className?: string;
}

const toneSolid: Record<Tone, string> = {
  neutral: 'bg-ink-700 text-white',
  brand: 'bg-brand-600 text-white',
  success: 'bg-emerald-600 text-white',
  warning: 'bg-amber-500 text-white',
  danger: 'bg-brand-700 text-white',
};

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', children, solid = false, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-semibold ${
      solid ? `${toneSolid[tone]} border-transparent` : toneChip[tone]
    } ${className}`}
  >
    {children}
  </span>
);

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message }) => (
  <div className="py-12 text-center">
    {icon && (
      <div className="w-12 h-12 mx-auto rounded-xl bg-ink-100 text-ink-400 flex items-center justify-center">
        {icon}
      </div>
    )}
    <p className="mt-3 text-sm font-semibold text-ink-700">{title}</p>
    {message && <p className="mt-1 text-xs text-ink-500 max-w-sm mx-auto">{message}</p>}
  </div>
);

interface ProgressBarProps {
  value: number; // 0 - 100
  tone?: Tone;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ value, tone = 'brand', className = '' }) => (
  <div className={`h-1.5 w-full rounded-full bg-ink-100 overflow-hidden ${className}`}>
    <div
      className={`h-full rounded-full ${toneBar[tone]}`}
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
);

interface ModuleHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

/** Page title block used at the top of every portal module. */
export const ModuleHeader: React.FC<ModuleHeaderProps> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
    <div>
      <h1 className="text-lg font-bold text-ink-900">{title}</h1>
      {subtitle && <p className="text-xs text-ink-500 mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </div>
);

interface NavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string | null;
  alert?: boolean;
}

interface SidebarNavProps {
  items: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  variant?: 'dark' | 'light';
}

/** Vertical navigation rail shared by the nurse and admin portals. */
export const SidebarNav: React.FC<SidebarNavProps> = ({ items, activeId, onSelect, variant = 'dark' }) => {
  const dark = variant === 'dark';
  return (
    <nav className="flex flex-col gap-1 px-3">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              dark
                ? active
                  ? 'bg-brand-600 text-white'
                  : 'text-ink-300 hover:text-white hover:bg-ink-800'
                : active
                  ? 'bg-brand-600 text-white'
                  : 'text-ink-600 hover:text-ink-900 hover:bg-ink-100'
            }`}
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
            {item.badge != null && String(item.badge) !== '0' && (
              <span
                className={`ml-auto shrink-0 min-w-5 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-center ${
                  item.alert
                    ? 'bg-brand-100 text-brand-800'
                    : dark
                      ? active ? 'bg-white/20 text-white' : 'bg-ink-800 text-ink-200'
                      : 'bg-ink-100 text-ink-600'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
