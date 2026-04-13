import React from 'react';
import {
  LayoutDashboard,
  Smartphone,
  TrendingUp,
  Wallet,
  BarChart3,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { id: 'dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
  { id: 'inventory',  label: 'Inventory',  icon: Smartphone },
  { id: 'sales',      label: 'Sales',      icon: TrendingUp },
  { id: 'finance',    label: 'Finance',    icon: Wallet },
  { id: 'analytics',  label: 'Analytics',  icon: BarChart3 },
] as const;

const BOTTOM_ITEMS = [
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, isSidebarOpen, toggleSidebar } = useStore();

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col h-screen fixed left-0 top-0 z-40',
        'bg-surface-low border-r border-border transition-[width] duration-300 ease-in-out',
        isSidebarOpen ? 'w-60' : 'w-[68px]'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center h-16 px-4 border-b border-border shrink-0', !isSidebarOpen && 'justify-center')}>
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Shield size={16} className="text-primary" />
        </div>
        {isSidebarOpen && (
          <div className="ml-3 overflow-hidden">
            <p className="font-headline font-extrabold text-sm tracking-tight text-on-surface leading-none">OPERATOR</p>
            <p className="text-[9px] text-on-surface-variant uppercase tracking-[0.15em] mt-0.5">Intel Platform</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-0.5 px-2 py-4 overflow-y-auto no-scrollbar">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              title={!isSidebarOpen ? label : undefined}
              className={cn(
                'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 group w-full text-left',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-on-surface-variant hover:bg-surface-high hover:text-on-surface-muted'
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-primary rounded-r-full" />
              )}
              <Icon size={18} className="shrink-0" />
              {isSidebarOpen && (
                <span className="truncate font-sans font-semibold tracking-wide text-xs uppercase">{label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom items + collapse toggle */}
      <div className="px-2 pb-4 border-t border-border pt-3 space-y-0.5">
        {BOTTOM_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            title={!isSidebarOpen ? label : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 w-full text-left',
              activeTab === id
                ? 'bg-primary/10 text-primary'
                : 'text-on-surface-variant hover:bg-surface-high hover:text-on-surface-muted'
            )}
          >
            <Icon size={18} className="shrink-0" />
            {isSidebarOpen && <span className="truncate font-sans font-semibold tracking-wide text-xs uppercase">{label}</span>}
          </button>
        ))}

        <button
          onClick={toggleSidebar}
          title={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-on-surface-variant hover:bg-surface-high hover:text-on-surface-muted transition-all w-full text-left"
        >
          {isSidebarOpen
            ? <><ChevronLeft size={18} className="shrink-0" /><span className="truncate font-sans font-semibold tracking-wide text-xs uppercase">Collapse</span></>
            : <ChevronRight size={18} className="shrink-0" />
          }
        </button>
      </div>
    </aside>
  );
};
