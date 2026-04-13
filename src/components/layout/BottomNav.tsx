import React from 'react';
import { LayoutDashboard, Smartphone, TrendingUp, Wallet, BarChart3 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

const ITEMS = [
  { id: 'dashboard', label: 'Dash',      icon: LayoutDashboard },
  { id: 'inventory', label: 'Stock',     icon: Smartphone },
  { id: 'sales',     label: 'Sales',     icon: TrendingUp },
  { id: 'finance',   label: 'Finance',   icon: Wallet },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
] as const;

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useStore();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-stretch h-14">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={cn(
                'flex-1 flex flex-col items-center justify-center gap-0.5 transition-all duration-150 relative',
                active ? 'text-primary' : 'text-on-surface-variant'
              )}
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[2px] bg-primary rounded-b-full" />
              )}
              <Icon size={19} strokeWidth={active ? 2.5 : 1.8} />
              <span className={cn('text-[9px] font-semibold uppercase tracking-wider', active ? 'text-primary' : '')}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
