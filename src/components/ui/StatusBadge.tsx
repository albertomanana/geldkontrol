import React from 'react';
import { cn, STATUS_COLORS, STATUS_LABELS } from '../../lib/utils';
import { DeviceStatus } from '../../types';

interface StatusBadgeProps {
  status: DeviceStatus;
  dot?: boolean;
  size?: 'xs' | 'sm';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, dot = true, size = 'xs' }) => {
  const c = STATUS_COLORS[status];
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wider',
      c.bg, c.text,
      size === 'xs' ? 'text-[9px] px-2 py-0.5' : 'text-[10px] px-2.5 py-1'
    )}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', c.dot)} />}
      {STATUS_LABELS[status]}
    </span>
  );
};
