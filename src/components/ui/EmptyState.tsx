import React from 'react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, className }) => (
  <div className={cn('flex flex-col items-center justify-center py-16 px-6 text-center', className)}>
    <div className="w-14 h-14 rounded-2xl bg-surface-high flex items-center justify-center text-on-surface-variant mb-4">
      {icon}
    </div>
    <h3 className="font-headline font-bold text-base text-on-surface-muted mb-1">{title}</h3>
    {description && <p className="text-xs text-on-surface-variant max-w-xs leading-relaxed">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
