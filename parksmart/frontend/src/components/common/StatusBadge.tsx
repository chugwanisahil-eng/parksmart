import { Bike, Car, CarFront, Truck } from 'lucide-react';
import type { SessionStatus, SlotStatus, VehicleType } from '../../types/parking';
import { VEHICLE_TYPE_LABELS } from '../../utils/formatters';

interface SlotStatusBadgeProps {
  status: SlotStatus;
}

export function SlotStatusBadge({ status }: SlotStatusBadgeProps) {
  const isAvailable = status === 'AVAILABLE';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        isAvailable
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
          : 'bg-rose-50 text-rose-700 ring-rose-600/20'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAvailable ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
      />
      {isAvailable ? 'Available' : 'Occupied'}
    </span>
  );
}

interface SessionStatusBadgeProps {
  status: SessionStatus;
}

export function SessionStatusBadge({ status }: SessionStatusBadgeProps) {
  const isParked = status === 'PARKED';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        isParked
          ? 'bg-blue-50 text-blue-700 ring-blue-600/20'
          : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isParked ? 'bg-blue-500' : 'bg-emerald-500'
        }`}
      />
      {isParked ? 'Parked' : 'Completed'}
    </span>
  );
}

interface VehicleTypeBadgeProps {
  type: VehicleType;
}

const VEHICLE_STYLES: Record<VehicleType, string> = {
  BIKE: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  CAR: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  SUV: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  TRUCK: 'bg-slate-100 text-slate-700 ring-slate-600/20',
};

export function VehicleTypeIcon({
  type,
  className = 'h-3.5 w-3.5',
}: {
  type: VehicleType;
  className?: string;
}) {
  switch (type) {
    case 'BIKE':
      return <Bike className={className} />;
    case 'CAR':
      return <Car className={className} />;
    case 'SUV':
      return <CarFront className={className} />;
    case 'TRUCK':
      return <Truck className={className} />;
  }
}

export function VehicleTypeBadge({ type }: VehicleTypeBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${VEHICLE_STYLES[type]}`}
    >
      <VehicleTypeIcon type={type} className="h-3.5 w-3.5" />
      {VEHICLE_TYPE_LABELS[type]}
    </span>
  );
}
