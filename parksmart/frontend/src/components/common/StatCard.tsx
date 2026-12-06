import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: ReactNode;
  accent?: 'blue' | 'green' | 'red' | 'amber';
  indicator?: ReactNode;
}

const ACCENT_CLASSES = {
  blue: 'bg-blue-50 text-blue-600 ring-blue-600/15',
  green: 'bg-emerald-50 text-emerald-600 ring-emerald-600/15',
  red: 'bg-rose-50 text-rose-600 ring-rose-600/15',
  amber: 'bg-amber-50 text-amber-600 ring-amber-600/15',
};

export function StatCard({
  title,
  value,
  description,
  icon,
  accent = 'blue',
  indicator,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${ACCENT_CLASSES[accent]}`}
        >
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">{description}</p>
        {indicator}
      </div>
    </div>
  );
}
