import React, { useEffect, useState } from 'react';
import { seedDatabase } from '../db/seed';
import { Shield } from 'lucide-react';

export const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    seedDatabase()
      .catch(err => {
        console.error('DB seed error:', err);
        setError('Failed to initialise database. Please refresh.');
      })
      .finally(() => setReady(true));
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center p-8 max-w-sm">
          <div className="w-12 h-12 rounded-2xl bg-tertiary/10 flex items-center justify-center mx-auto mb-4">
            <Shield size={24} className="text-tertiary" />
          </div>
          <p className="font-headline font-bold text-base text-on-surface mb-2">Initialisation Error</p>
          <p className="text-sm text-on-surface-variant mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Shield size={24} className="text-primary" />
          </div>
          <div className="flex gap-1">
            {[0,1,2].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
