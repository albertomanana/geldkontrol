import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { ToastStack } from '../ui/ToastStack';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { isSidebarOpen, activeTab } = useStore();

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <Header />

      <main
        className={cn(
          'pt-16 transition-[margin-left] duration-300 ease-in-out',
          'pb-safe-nav md:pb-8',
          'md:ml-[68px]',
          isSidebarOpen && 'md:ml-60'
        )}
      >
        <div className="p-4 md:p-6 max-w-[1400px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <BottomNav />
      <ToastStack />
    </div>
  );
};
