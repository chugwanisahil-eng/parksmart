import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface OccupancyDonutCardProps {
  availableSlots: number;
  occupiedSlots: number;
  occupancyPercentage: number;
}

const COLORS = {
  occupied: '#ef4444', // red-500
  available: '#10b981', // emerald-500
};

export function OccupancyDonutCard({
  availableSlots,
  occupiedSlots,
  occupancyPercentage,
}: OccupancyDonutCardProps) {
  const data = [
    { name: 'Occupied', value: occupiedSlots, color: COLORS.occupied },
    { name: 'Available', value: availableSlots, color: COLORS.available },
  ];

  const total = availableSlots + occupiedSlots;

  return (
    <div className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Parking Occupancy
          </h2>
          <p className="text-xs text-slate-500">
            Live slot utilization across all decks
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
            occupancyPercentage >= 85
              ? 'bg-rose-50 text-rose-700'
              : occupancyPercentage >= 65
                ? 'bg-amber-50 text-amber-700'
                : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {occupancyPercentage}% Full
        </span>
      </div>

      <div className="relative mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={64}
              outerRadius={86}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number, name: string) => [
                `${value} slots`,
                name,
              ]}
              contentStyle={{
                borderRadius: '0.5rem',
                borderColor: '#e2e8f0',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Metric */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {occupancyPercentage}%
          </span>
          <span className="text-[11px] font-medium text-slate-500">
            Occupied
          </span>
        </div>
      </div>

      {/* Legend Breakdown */}
      <div className="mt-2 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between rounded-lg bg-emerald-50/60 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-slate-700">Available</span>
          </div>
          <span className="text-sm font-semibold text-slate-900 tabular-nums">
            {availableSlots}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-rose-50/60 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="text-xs font-medium text-slate-700">Occupied</span>
          </div>
          <span className="text-sm font-semibold text-slate-900 tabular-nums">
            {occupiedSlots}
          </span>
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-400">
        {total} total managed parking bays
      </p>
    </div>
  );
}
