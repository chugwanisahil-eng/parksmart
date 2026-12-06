import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Calendar,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { useAsync } from '../hooks/useAsync';
import {
  VEHICLE_TYPE_LABELS,
  formatCurrency,
  formatDate,
  formatDuration,
} from '../utils/formatters';
import { StatCard } from '../components/common/StatCard';
import {
  EmptyState,
  ErrorAlert,
  LoadingSpinner,
} from '../components/common/FeedbackStates';
import { VehicleTypeBadge } from '../components/common/StatusBadge';

export default function Earnings() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const reportQuery = useAsync(
    () => dashboardService.getEarningsReport(startDate, endDate),
    [startDate, endDate]
  );

  if (reportQuery.loading && !reportQuery.data) {
    return <LoadingSpinner label="Generating earnings & revenue report..." />;
  }

  if (reportQuery.error) {
    return (
      <ErrorAlert
        message={reportQuery.error}
        onRetry={() => void reportQuery.refetch()}
      />
    );
  }

  const report = reportQuery.data;
  if (!report) return null;

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Earnings"
          value={formatCurrency(report.todayEarnings)}
          description="Settled revenue today"
          icon={<DollarSign className="h-5 w-5" />}
          accent="green"
        />
        <StatCard
          title="This Week"
          value={formatCurrency(report.weeklyEarnings)}
          description="Rolling 7-day collection"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          title="This Month"
          value={formatCurrency(report.monthlyEarnings)}
          description="Month-to-date gross total"
          icon={<Wallet className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          title="Completed Sessions"
          value={report.completedSessions.toLocaleString()}
          description={`Avg ticket ${formatCurrency(report.averageSessionFee)}`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="blue"
        />
      </section>

      {/* Date Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Calendar className="h-4 w-4 text-slate-400" />
          <span>Filter Report Date Range</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="earnings-start"
              className="text-xs font-medium text-slate-500"
            >
              From
            </label>
            <input
              id="earnings-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="earnings-end"
              className="text-xs font-medium text-slate-500"
            >
              To
            </label>
            <input
              id="earnings-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
            />
          </div>
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Revenue Chart & Vehicle-Type Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-8">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Daily Revenue Chart
            </h2>
            <p className="text-xs text-slate-500">
              Gross fee collections per day across selected range
            </p>
          </div>

          {report.chartPoints.length === 0 ? (
            <EmptyState
              title="No revenue data in range"
              description="Try expanding or clearing the selected date filter."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.chartPoints}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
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
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      formatCurrency(value),
                      'Revenue',
                    ]}
                    contentStyle={{
                      borderRadius: '0.5rem',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    }}
                  />
                  <Bar
                    dataKey="earnings"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Vehicle-Type-Wise Revenue Breakdown */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Revenue by Vehicle Type
          </h2>
          <p className="text-xs text-slate-500">
            Category share of total completed fees
          </p>

          <div className="mt-5 space-y-4">
            {report.revenueByVehicleType.map((item) => (
              <div
                key={item.vehicleType}
                className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <VehicleTypeBadge type={item.vehicleType} />
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatCurrency(item.revenue)}
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${item.sharePercent}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>
                    {item.sessions} {VEHICLE_TYPE_LABELS[item.vehicleType]} sessions
                  </span>
                  <span className="font-semibold text-slate-700">
                    {item.sharePercent}% share
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Earnings Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Daily Earnings Ledger
          </h2>
          <p className="text-xs text-slate-500">
            Day-by-day summary of completed sessions and collected revenue
          </p>
        </div>

        {report.dailyBreakdown.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No daily records match filter"
              description="Clear the date filter to view all daily earnings records."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3">Completed Sessions</th>
                  <th className="px-4 py-3">Avg. Duration</th>
                  <th className="px-5 py-3 text-right">Daily Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.dailyBreakdown.map((row) => (
                  <tr
                    key={row.date}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3 text-xs font-medium text-slate-900">
                      {formatDate(row.date + 'T12:00:00')}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                      {row.sessions} sessions
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                      {row.avgDurationMinutes > 0
                        ? formatDuration(row.avgDurationMinutes)
                        : '—'}
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-semibold text-emerald-700 tabular-nums">
                      {formatCurrency(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
