import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

const ICONS = {
  success: <CheckCircle2 size={16} className="text-secondary shrink-0" />,
  error:   <XCircle     size={16} className="text-tertiary shrink-0" />,
  info:    <Info        size={16} className="text-primary shrink-0" />,
};

const BORDERS = {
  success: 'border-secondary/30',
  error:   'border-tertiary/30',
  info:    'border-primary/30',
};

export const ToastStack: React.FC = () => {
  const { toasts, removeToast } = useStore();

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl',
              'bg-surface-overlay border shadow-2xl shadow-black/40 min-w-[240px] max-w-[320px]',
              BORDERS[t.type]
            )}
          >
            {ICONS[t.type]}
            <span className="text-sm font-medium text-on-surface flex-1">{t.message}</span>
            <button
              onClick={() => removeToast(t.id)}
              className="ml-1 p-0.5 rounded text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <X size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
