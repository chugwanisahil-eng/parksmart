import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  CheckCircle2,
  DollarSign,
  LogIn,
  LogOut,
  ParkingSquare,
  TrendingUp,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import type { RevenuePeriod } from '../types/dashboard';
import { useAsync } from '../hooks/useAsync';
import { formatCurrency } from '../utils/formatters';
import { StatCard } from '../components/common/StatCard';
import { ErrorAlert, LoadingSpinner } from '../components/common/FeedbackStates';
import { OccupancyDonutCard } from '../components/dashboard/OccupancyDonutCard';
import { RevenueOverviewCard } from '../components/dashboard/RevenueOverviewCard';
import { RecentVehiclesTable } from '../components/dashboard/RecentVehiclesTable';
import { AvailabilityByTypeCard } from '../components/dashboard/AvailabilityByTypeCard';

export default function Dashboard() {
  const [period, setPeriod] = useState<RevenuePeriod>('WEEKLY');

  const summaryQuery = useAsync(() => dashboardService.getSummary(), []);
  const revenueQuery = useAsync(
    () => dashboardService.getRevenueOverview(period),
    [period]
  );

  if (summaryQuery.loading && !summaryQuery.data) {
    return <LoadingSpinner label="Loading facility dashboard..." />;
  }

  if (summaryQuery.error) {
    return (
      <ErrorAlert
        message={summaryQuery.error}
        onRetry={() => {
          void summaryQuery.refetch();
          void revenueQuery.refetch();
        }}
      />
    );
  }

  const summary = summaryQuery.data;
  if (!summary) return null;

  return (
    <div className="space-y-6">
      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-slate-500">
          Live operational snapshot • Auto-synced with facility bay sensors
        </p>
        <div className="flex items-center gap-2.5">
          <Link
            to="/entry"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <LogIn className="h-3.5 w-3.5" />
            Vehicle Entry
          </Link>
          <Link
            to="/exit"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Vehicle Exit
          </Link>
        </div>
      </div>

      {/* 4 Major KPI Stat Cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          title="Total Parking Slots"
          value={summary.totalSlots}
          description="Configured bays across 3 levels"
          icon={<ParkingSquare className="h-5 w-5" />}
          accent="blue"
          indicator={
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              4 zones
            </span>
          }
        />
        <StatCard
          title="Available Slots"
          value={summary.availableSlots}
          description="Ready for immediate allocation"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="green"
          indicator={
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums">
              {100 - summary.occupancyPercentage}% free
            </span>
          }
        />
        <StatCard
          title="Occupied Slots"
          value={summary.occupiedSlots}
          description="Active vehicles currently parked"
          icon={<Car className="h-5 w-5" />}
          accent="red"
          indicator={
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 tabular-nums">
              {summary.occupancyPercentage}% used
            </span>
          }
        />
        <StatCard
          title="Today's Earnings"
          value={formatCurrency(summary.todayEarnings)}
          description="Settled fees collected today"
          icon={<DollarSign className="h-5 w-5" />}
          accent="amber"
          indicator={
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums">
              <TrendingUp className="h-3 w-3" />+{summary.earningsChangePercent}%
            </span>
          }
        />
      </section>

      {/* A. Occupancy Donut & B. Revenue Overview */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <OccupancyDonutCard
            availableSlots={summary.availableSlots}
            occupiedSlots={summary.occupiedSlots}
            occupancyPercentage={summary.occupancyPercentage}
          />
        </div>
        <div className="lg:col-span-8">
          {revenueQuery.error ? (
            <ErrorAlert
              message={revenueQuery.error}
              onRetry={() => void revenueQuery.refetch()}
            />
          ) : (
            <RevenueOverviewCard
              period={period}
              onPeriodChange={setPeriod}
              points={revenueQuery.data?.points ?? []}
              totalEarnings={revenueQuery.data?.totalEarnings ?? 0}
              loading={revenueQuery.loading}
            />
          )}
        </div>
      </section>

      {/* C. Recently Parked Vehicles & D. Parking Availability */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <RecentVehiclesTable vehicles={summary.recentVehicles} />
        </div>
        <div className="lg:col-span-4">
          <AvailabilityByTypeCard items={summary.availabilityByType} />
        </div>
      </section>
    </div>
  );
}
