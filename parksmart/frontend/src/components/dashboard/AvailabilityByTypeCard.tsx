import { Link } from 'react-router-dom';
import type { VehicleTypeAvailability } from '../../types/dashboard';
import { VEHICLE_TYPE_LABELS } from '../../utils/formatters';
import { VehicleTypeIcon } from '../common/StatusBadge';

interface AvailabilityByTypeCardProps {
  items: VehicleTypeAvailability[];
}

export function AvailabilityByTypeCard({ items }: AvailabilityByTypeCardProps) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Parking Availability
          </h2>
          <p className="text-xs text-slate-500">
            Open bays by vehicle category
          </p>
        </div>
        <Link
          to="/slots"
          className="text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          Slot map
        </Link>
      </div>

      <div className="mt-5 space-y-4">
        {items.map((item) => {
          const availableRatio =
            item.total > 0 ? Math.round((item.available / item.total) * 100) : 0;
          const isLow = availableRatio <= 25;
          const isZero = item.available === 0;

          const barColor = isZero
            ? 'bg-rose-500'
            : isLow
              ? 'bg-amber-500'
              : 'bg-emerald-500';

          const badgeStyle = isZero
            ? 'bg-rose-50 text-rose-700'
            : isLow
              ? 'bg-amber-50 text-amber-700'
              : 'bg-emerald-50 text-emerald-700';

          return (
            <div
              key={item.vehicleType}
              className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow-2xs ring-1 ring-slate-200/80">
                    <VehicleTypeIcon type={item.vehicleType} className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {VEHICLE_TYPE_LABELS[item.vehicleType]}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {item.occupied} occupied • {item.total} total
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${badgeStyle}`}
                >
                  {item.available} free
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${availableRatio}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
