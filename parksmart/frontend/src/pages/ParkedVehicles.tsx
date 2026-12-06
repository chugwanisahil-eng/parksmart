import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { LogOut, RefreshCw, Search } from 'lucide-react';
import { parkingService } from '../services/parkingService';
import type { VehicleType } from '../types/parking';
import { formatDate, formatDuration, formatTime } from '../utils/formatters';
import { useAsync } from '../hooks/useAsync';
import {
  EmptyState,
  ErrorAlert,
  LoadingSpinner,
} from '../components/common/FeedbackStates';
import {
  SessionStatusBadge,
  VehicleTypeBadge,
} from '../components/common/StatusBadge';
import type { LayoutContextValue } from '../components/layout/AppLayout';

type TypeFilter = 'ALL' | VehicleType;

export default function ParkedVehicles() {
  const { searchQuery, setSearchQuery } = useOutletContext<LayoutContextValue>();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');

  const vehiclesQuery = useAsync(() => parkingService.getParkedVehicles(), []);

  const filteredVehicles = useMemo(() => {
    const items = vehiclesQuery.data ?? [];
    const q = searchQuery.trim().toUpperCase();
    return items.filter((v) => {
      if (typeFilter !== 'ALL' && v.vehicleType !== typeFilter) return false;
      if (q && !v.vehicleNumber.toUpperCase().includes(q)) return false;
      return true;
    });
  }, [vehiclesQuery.data, typeFilter, searchQuery]);

  if (vehiclesQuery.loading && !vehiclesQuery.data) {
    return <LoadingSpinner label="Loading parked vehicles..." />;
  }

  if (vehiclesQuery.error) {
    return (
      <ErrorAlert
        message={vehiclesQuery.error}
        onRetry={() => void vehiclesQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vehicle number..."
              aria-label="Search vehicle number"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            aria-label="Filter by vehicle type"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
          >
            <option value="ALL">All Vehicle Types</option>
            <option value="BIKE">Bike</option>
            <option value="CAR">Car</option>
            <option value="SUV">SUV</option>
            <option value="TRUCK">Truck</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Showing {filteredVehicles.length} active{' '}
            {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}
          </span>
          <button
            type="button"
            onClick={() => void vehiclesQuery.refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${vehiclesQuery.loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        {filteredVehicles.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No parked vehicles found"
              description={
                searchQuery || typeFilter !== 'ALL'
                  ? 'No active vehicles match your current search or type filter.'
                  : 'There are currently no vehicles parked in the facility.'
              }
              action={
                searchQuery || typeFilter !== 'ALL' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setTypeFilter('ALL');
                    }}
                    className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <Link
                    to="/entry"
                    className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Register Vehicle Entry
                  </Link>
                )
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Vehicle Number</th>
                  <th className="px-4 py-3.5">Vehicle Type</th>
                  <th className="px-4 py-3.5">Parking Slot</th>
                  <th className="px-4 py-3.5">Entry Date</th>
                  <th className="px-4 py-3.5">Entry Time</th>
                  <th className="px-4 py-3.5">Parking Duration</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.map((vehicle) => (
                  <tr
                    key={vehicle.sessionId}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                      {vehicle.vehicleNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <VehicleTypeBadge type={vehicle.vehicleType} />
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                        {vehicle.slotNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                      {formatDate(vehicle.entryTime)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                      {formatTime(vehicle.entryTime)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-800 tabular-nums">
                      {formatDuration(vehicle.durationMinutes)}
                    </td>
                    <td className="px-4 py-3.5">
                      <SessionStatusBadge status={vehicle.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/exit?plate=${encodeURIComponent(
                          vehicle.vehicleNumber
                        )}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <LogOut className="h-3 w-3" />
                        Exit
                      </Link>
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
