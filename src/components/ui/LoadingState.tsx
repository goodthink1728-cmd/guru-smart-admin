import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LoadingStateProps {
  message?: string;
  className?: string;
  type?: 'spinner' | 'skeleton';
}

export function LoadingState({
  message = 'Memuat data...',
  className,
  type = 'spinner',
}: LoadingStateProps) {
  if (type === 'skeleton') {
    return (
      <div className={cn('w-full space-y-3 animate-pulse', className)}>
        <div className="h-8 bg-slate-200 rounded-lg w-1/3" />
        <div className="h-32 bg-slate-200 rounded-xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-24 bg-slate-200 rounded-xl" />
          <div className="h-24 bg-slate-200 rounded-xl" />
          <div className="h-24 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-12 text-center space-y-3',
        className
      )}
    >
      <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      <p className="text-xs font-medium text-slate-500">{message}</p>
    </div>
  );
}
