import React, { useState } from 'react';
import { Search, Eye, EyeOff, Menu, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

export const Header: React.FC = () => {
  const { isSidebarOpen, toggleSidebar, revealSensitiveData, setRevealSensitiveData } = useStore();
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header
      className={cn(
        'fixed top-0 right-0 h-16 z-30 flex items-center justify-between px-4 md:px-6',
        'glass border-b border-border transition-[left] duration-300 ease-in-out',
        'left-0 md:left-[68px]',
        isSidebarOpen && 'md:left-60'
      )}
    >
      {/* Left: mobile menu toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-high hover:text-on-surface-muted transition-colors md:hidden"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Search */}
        <div className={cn('relative transition-all duration-200', searchFocused ? 'w-56 md:w-72' : 'w-40 md:w-56')}>
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
          <input
            type="text"
            placeholder="Search..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className={cn(
              'w-full bg-surface-high rounded-lg py-2 pl-9 pr-3 text-sm text-on-surface',
              'placeholder:text-on-surface-variant border border-transparent',
              'focus:outline-none focus:border-primary/50 focus:bg-surface-overlay transition-all duration-200'
            )}
          />
        </div>
      </div>

      {/* Right: sensitive data toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setRevealSensitiveData(!revealSensitiveData)}
          title={revealSensitiveData ? 'Hide sensitive data' : 'Reveal sensitive data'}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150',
            revealSensitiveData
              ? 'bg-tertiary/10 text-tertiary border border-tertiary/20'
              : 'bg-surface-high text-on-surface-variant hover:text-on-surface-muted border border-transparent'
          )}
        >
          {revealSensitiveData ? <Eye size={14} /> : <EyeOff size={14} />}
          <span className="hidden sm:inline">{revealSensitiveData ? 'Visible' : 'Masked'}</span>
        </button>
      </div>
    </header>
  );
};
