import type { ParkingSlot } from '../../types/parking';
import { VEHICLE_TYPE_LABELS, formatTime } from '../../utils/formatters';
import { VehicleTypeIcon } from '../common/StatusBadge';

interface ParkingSlotCardProps {
  slot: ParkingSlot;
  onSelect?: (slot: ParkingSlot) => void;
}

export function ParkingSlotCard({ slot, onSelect }: ParkingSlotCardProps) {
  const isAvailable = slot.status === 'AVAILABLE';

  return (
    <button
      type="button"
      onClick={() => onSelect?.(slot)}
      className={`group relative flex flex-col justify-between rounded-xl border-2 p-3.5 text-left transition-all ${
        isAvailable
          ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400 hover:bg-emerald-50/80 hover:shadow-xs'
          : 'border-rose-200 bg-rose-50/50 hover:border-rose-400 hover:bg-rose-50/80 hover:shadow-xs'
      }`}
    >
      {/* Top Lane Marker & Status Dot */}
      <div className="flex w-full items-center justify-between gap-2">
        <span className="font-mono text-sm font-bold tracking-tight text-slate-900">
          {slot.slotNumber}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
            isAvailable
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-rose-100 text-rose-800'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isAvailable ? 'bg-emerald-600' : 'bg-rose-600'
            }`}
          />
          {isAvailable ? 'Available' : 'Occupied'}
        </span>
      </div>

      {/* Center Visual Bay */}
      <div className="my-3 flex items-center gap-2">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            isAvailable
              ? 'bg-emerald-100/80 text-emerald-700'
              : 'bg-rose-100/80 text-rose-700'
          }`}
        >
          <VehicleTypeIcon type={slot.vehicleType} className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-700">
            {VEHICLE_TYPE_LABELS[slot.vehicleType]}
          </p>
          <p className="truncate text-[11px] text-slate-500">{slot.floor}</p>
        </div>
      </div>

      {/* Bottom Bay Plate / Vacant Label */}
      <div className="w-full border-t border-dashed border-slate-200/90 pt-2">
        {isAvailable ? (
          <p className="text-[11px] font-medium text-emerald-700">
            Ready for allocation
          </p>
        ) : (
          <div className="flex items-center justify-between gap-1">
            <span className="truncate font-mono text-[11px] font-semibold text-slate-800">
              {slot.currentVehicleNumber}
            </span>
            {slot.occupiedSince && (
              <span className="shrink-0 text-[10px] text-slate-500 tabular-nums">
                {formatTime(slot.occupiedSince)}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
