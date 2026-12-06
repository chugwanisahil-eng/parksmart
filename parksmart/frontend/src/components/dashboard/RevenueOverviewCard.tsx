import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { RevenuePeriod, RevenuePoint } from '../../types/dashboard';
import { formatCurrency } from '../../utils/formatters';

interface RevenueOverviewCardProps {
  period: RevenuePeriod;
  onPeriodChange: (period: RevenuePeriod) => void;
  points: RevenuePoint[];
  totalEarnings: number;
  loading?: boolean;
}

export function RevenueOverviewCard({
  period,
  onPeriodChange,
  points,
  totalEarnings,
  loading = false,
}: RevenueOverviewCardProps) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Revenue Overview
            </h2>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 tabular-nums">
              {formatCurrency(totalEarnings)}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Daily parking fee collections ({period === 'WEEKLY' ? 'Last 7 days' : 'Last 14 days'})
          </p>
        </div>

        {/* Weekly / Monthly Filter */}
        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
          role="group"
          aria-label="Revenue period filter"
        >
          {(['WEEKLY', 'MONTHLY'] as const).map((option) => {
            const active = period === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onPeriodChange(option)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {option === 'WEEKLY' ? 'Weekly' : 'Monthly'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 h-64 w-full">
        {loading ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Updating chart...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={points}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), 'Earnings']}
                labelFormatter={(label) => `Date: ${label}`}
                contentStyle={{
                  borderRadius: '0.5rem',
                  borderColor: '#e2e8f0',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
              />
              <Area
                type="monotone"
                dataKey="earnings"
                stroke="#2563eb"
                strokeWidth={2.25}
                fillOpacity={1}
                fill="url(#revenueFill)"
                activeDot={{ r: 5, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
