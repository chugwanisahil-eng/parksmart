import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  CheckCircle2,
  Layers,
  ParkingSquare,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { parkingService } from '../services/parkingService';
import type { ParkingSlot } from '../types/parking';
import { VEHICLE_TYPE_LABELS, formatDateTime } from '../utils/formatters';
import { useAsync } from '../hooks/useAsync';
import {
  EmptyState,
  ErrorAlert,
  LoadingSpinner,
} from '../components/common/FeedbackStates';
import { ParkingSlotCard } from '../components/parking/ParkingSlotCard';
import { SlotStatusBadge, VehicleTypeBadge } from '../components/common/StatusBadge';
import type { LayoutContextValue } from '../components/layout/AppLayout';

type SlotFilter =
  | 'ALL'
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'BIKE'
  | 'CAR'
  | 'SUV'
  | 'TRUCK';

const FILTERS: { key: SlotFilter; label: string }[] = [
  { key: 'ALL', label: 'All Slots' },
  { key: 'AVAILABLE', label: 'Available' },
  { key: 'OCCUPIED', label: 'Occupied' },
  { key: 'BIKE', label: 'Bike' },
  { key: 'CAR', label: 'Car' },
  { key: 'SUV', label: 'SUV' },
  { key: 'TRUCK', label: 'Truck' },
];

export default function ParkingSlots() {
  const { searchQuery } = useOutletContext<LayoutContextValue>();
  const [activeFilter, setActiveFilter] = useState<SlotFilter>('ALL');
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);

  const slotsQuery = useAsync(() => parkingService.getSlots(), []);

  const slots = slotsQuery.data ?? [];
  const totalCount = slots.length;
  const availableCount = slots.filter((s) => s.status === 'AVAILABLE').length;
  const occupiedCount = totalCount - availableCount;

  const filteredSlots = useMemo(() => {
    const query = searchQuery.trim().toUpperCase();
    return slots.filter((slot) => {
      if (activeFilter === 'AVAILABLE' && slot.status !== 'AVAILABLE') {
        return false;
      }
      if (activeFilter === 'OCCUPIED' && slot.status !== 'OCCUPIED') {
        return false;
      }
      if (
        (activeFilter === 'BIKE' ||
          activeFilter === 'CAR' ||
          activeFilter === 'SUV' ||
          activeFilter === 'TRUCK') &&
        slot.vehicleType !== activeFilter
      ) {
        return false;
      }
      if (query) {
        const matchSlot = slot.slotNumber.toUpperCase().includes(query);
        const matchPlate = (slot.currentVehicleNumber ?? '')
          .toUpperCase()
          .includes(query);
        if (!matchSlot && !matchPlate) return false;
      }
      return true;
    });
  }, [slots, activeFilter, searchQuery]);

  // Group slots by zone to mirror real facility bays
  const groupedZones = useMemo(() => {
    const groups = new Map<string, ParkingSlot[]>();
    for (const slot of filteredSlots) {
      const list = groups.get(slot.zone) ?? [];
      list.push(slot);
      groups.set(slot.zone, list);
    }
    return Array.from(groups.entries());
  }, [filteredSlots]);

  if (slotsQuery.loading && !slotsQuery.data) {
    return <LoadingSpinner label="Loading parking slot layout..." />;
  }

  if (slotsQuery.error) {
    return (
      <ErrorAlert
        message={slotsQuery.error}
        onRetry={() => void slotsQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Facility Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Slots</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {totalCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <ParkingSquare className="h-5 w-5" />
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-white px-5 py-4 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">Available Slots</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums">
              {availableCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-rose-200/80 bg-white px-5 py-4 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">Occupied Slots</p>
            <p className="mt-1 text-2xl font-bold text-rose-600 tabular-nums">
              {occupiedCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Filter Bar & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Slot filters">
          {FILTERS.map((f) => {
            const active = activeFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setActiveFilter(f.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-3 text-xs text-slate-600 sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Occupied
            </span>
          </div>
          <button
            type="button"
            onClick={() => void slotsQuery.refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${slotsQuery.loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Selected Slot Inspector Banner */}
      {selectedSlot && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/60 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm font-bold text-slate-900 ring-1 ring-slate-200">
              {selectedSlot.slotNumber}
            </span>
            <VehicleTypeBadge type={selectedSlot.vehicleType} />
            <SlotStatusBadge status={selectedSlot.status} />
            <span className="text-xs text-slate-600">
              {selectedSlot.zone}
              {selectedSlot.currentVehicleNumber && (
                <>
                  {' '}
                  • Plate:{' '}
                  <strong className="font-mono text-slate-900">
                    {selectedSlot.currentVehicleNumber}
                  </strong>
                  {selectedSlot.occupiedSince &&
                    ` (since ${formatDateTime(selectedSlot.occupiedSince)})`}
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {selectedSlot.status === 'AVAILABLE' ? (
              <Link
                to="/entry"
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Allocate Vehicle
              </Link>
            ) : (
              <Link
                to={`/exit?plate=${encodeURIComponent(
                  selectedSlot.currentVehicleNumber ?? ''
                )}`}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Process Exit
              </Link>
            )}
            <button
              type="button"
              onClick={() => setSelectedSlot(null)}
              className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Visual Parking Facility Bays Grouped by Zone */}
      {groupedZones.length === 0 ? (
        <EmptyState
          title="No matching parking slots"
          description="Try clearing your search query or switching the active category filter."
          action={
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              Show All Slots
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {groupedZones.map(([zoneName, zoneSlots]) => {
            const zoneFree = zoneSlots.filter(
              (s) => s.status === 'AVAILABLE'
            ).length;
            const zoneType = zoneSlots[0]?.vehicleType;

            return (
              <section
                key={zoneName}
                className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 text-slate-400" />
                    <h2 className="text-sm font-semibold text-slate-900">
                      {zoneName}
                    </h2>
                    {zoneType && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {VEHICLE_TYPE_LABELS[zoneType]}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {zoneFree} / {zoneSlots.length} available
                  </span>
                </div>

                {/* Bay Grid + Visual Lane Strip */}
                <div className="rounded-xl bg-slate-100/70 p-3.5 ring-1 ring-inset ring-slate-200/70">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {zoneSlots.map((slot) => (
                      <ParkingSlotCard
                        key={slot.id}
                        slot={slot}
                        onSelect={setSelectedSlot}
                      />
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-center border-t border-dashed border-slate-300 pt-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-400">
                      Driving Lane • One-Way Access
                    </span>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
