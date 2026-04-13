import React from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { AppInitializer } from './components/AppInitializer';
import { useStore } from './store/useStore';
import { Dashboard }  from './pages/Dashboard';
import { Inventory }  from './pages/Inventory';
import { Sales }      from './pages/Sales';
import { Finance }    from './pages/Finance';
import { Analytics }  from './pages/Analytics';
import { Settings, Clock, Users, FileText, Calculator } from 'lucide-react';

const OfflinePage: React.FC<{ label: string; icon: React.ReactNode }> = ({ label, icon }) => (
  <div className="flex flex-col items-center justify-center h-[60vh] gap-4 text-center">
    <div className="w-14 h-14 rounded-2xl bg-surface-high flex items-center justify-center text-on-surface-variant opacity-40">
      {icon}
    </div>
    <div>
      <p className="font-headline font-bold text-base text-on-surface-muted">{label}</p>
      <p className="text-xs text-on-surface-variant mt-1">This module is coming soon.</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const { activeTab } = useStore();

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':  return <Dashboard />;
      case 'inventory':  return <Inventory />;
      case 'sales':      return <Sales />;
      case 'finance':    return <Finance />;
      case 'analytics':  return <Analytics />;
      case 'calculator': return <OfflinePage label="Calculator" icon={<Calculator size={24} />} />;
      case 'calendar':   return <OfflinePage label="Timeline" icon={<Clock size={24} />} />;
      case 'contacts':   return <OfflinePage label="Contacts" icon={<Users size={24} />} />;
      case 'reports':    return <OfflinePage label="Reports" icon={<FileText size={24} />} />;
      case 'settings':   return <OfflinePage label="Settings" icon={<Settings size={24} />} />;
      default:           return <Dashboard />;
    }
  };

  return (
    <AppInitializer>
      <AppLayout>
        {renderContent()}
      </AppLayout>
    </AppInitializer>
  );
};

export default App;
