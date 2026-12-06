import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ParkedVehicle } from '../../types/parking';
import { formatDuration, formatTime } from '../../utils/formatters';
import { EmptyState } from '../common/FeedbackStates';
import { SessionStatusBadge, VehicleTypeBadge } from '../common/StatusBadge';

interface RecentVehiclesTableProps {
  vehicles: ParkedVehicle[];
}

export function RecentVehiclesTable({ vehicles }: RecentVehiclesTableProps) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Recently Parked Vehicles
          </h2>
          <p className="text-xs text-slate-500">
            Latest check-ins currently inside the facility
          </p>
        </div>
        <Link
          to="/vehicles"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <div className="p-5">
          <EmptyState
            title="No active vehicles"
            description="All parking slots are currently vacant. Check in a vehicle from Vehicle Entry."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Vehicle Number</th>
                <th className="px-4 py-3">Vehicle Type</th>
                <th className="px-4 py-3">Parking Slot</th>
                <th className="px-4 py-3">Entry Time</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vehicles.map((v) => (
                <tr
                  key={v.sessionId}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                    {v.vehicleNumber}
                  </td>
                  <td className="px-4 py-3.5">
                    <VehicleTypeBadge type={v.vehicleType} />
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                      {v.slotNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                    {formatTime(v.entryTime)}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-slate-700 tabular-nums">
                    {formatDuration(v.durationMinutes)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <SessionStatusBadge status={v.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
