import { useState, type FormEvent } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  LogIn,
  MapPin,
  Ticket,
} from 'lucide-react';
import { parkingService } from '../services/parkingService';
import { ApiClientError } from '../services/api';
import type { VehicleEntryResponse, VehicleType } from '../types/parking';
import {
  VEHICLE_TYPE_LABELS,
  VEHICLE_TYPE_OPTIONS,
  formatDate,
  formatTime,
} from '../utils/formatters';
import {
  normalizeVehicleNumber,
  validateVehicleNumber,
} from '../utils/validation';
import { useAsync } from '../hooks/useAsync';
import { SessionStatusBadge, VehicleTypeBadge } from '../components/common/StatusBadge';
import type { LayoutContextValue } from '../components/layout/AppLayout';

export default function VehicleEntry() {
  const { refreshNotifications } = useOutletContext<LayoutContextValue>();

  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType | ''>('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<VehicleEntryResponse | null>(
    null
  );
  const [showToast, setShowToast] = useState(false);

  const slotsQuery = useAsync(() => parkingService.getSlots(), []);

  const availableByType = (slotsQuery.data ?? []).reduce<
    Record<VehicleType, number>
  >(
    (acc, slot) => {
      if (slot.status === 'AVAILABLE') {
        acc[slot.vehicleType] += 1;
      }
      return acc;
    },
    { BIKE: 0, CAR: 0, SUV: 0, TRUCK: 0 }
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setFieldError(null);

    const plateError = validateVehicleNumber(vehicleNumber);
    if (plateError) {
      setFieldError(plateError);
      return;
    }

    if (!vehicleType) {
      setFieldError('Please select a vehicle type before allocating a slot.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await parkingService.allocateSlot({
        vehicleNumber: normalizeVehicleNumber(vehicleNumber),
        vehicleType,
      });
      setConfirmation(result);
      setVehicleNumber('');
      setVehicleType('');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4500);
      refreshNotifications();
      void slotsQuery.refetch();
    } catch (err) {
      const message =
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : 'Failed to allocate parking slot. Please try again.';
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Toast */}
      {showToast && confirmation && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              Slot <strong className="font-mono">{confirmation.slotNumber}</strong>{' '}
              allocated to{' '}
              <strong className="font-mono">{confirmation.vehicleNumber}</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowToast(false)}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Entry Form */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <LogIn className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Register Vehicle Check-In
                </h2>
                <p className="text-xs text-slate-500">
                  Enter license plate details to automatically assign the nearest vacant bay
                </p>
              </div>
            </div>

            {apiError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{apiError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="vehicle-number"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Vehicle Registration Number
                </label>
                <input
                  id="vehicle-number"
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => {
                    setVehicleNumber(e.target.value.toUpperCase());
                    if (fieldError) setFieldError(null);
                    if (apiError) setApiError(null);
                  }}
                  placeholder="e.g. CA-842-KLM or MH12DE1433"
                  autoComplete="off"
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold tracking-wide text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-slate-500">
                  4–15 alphanumeric characters (hyphens and spaces allowed).
                </p>
              </div>

              <div>
                <label
                  htmlFor="vehicle-type"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Vehicle Type
                </label>
                <select
                  id="vehicle-type"
                  value={vehicleType}
                  onChange={(e) => {
                    setVehicleType(e.target.value as VehicleType | '');
                    if (fieldError) setFieldError(null);
                    if (apiError) setApiError(null);
                  }}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                >
                  <option value="">Select vehicle category...</option>
                  {VEHICLE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.description} (
                      {availableByType[opt.value]} slots free)
                    </option>
                  ))}
                </select>
              </div>

              {fieldError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {fieldError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Allocating Slot...
                  </>
                ) : (
                  <>
                    <Ticket className="h-4 w-4" />
                    Allocate Parking Slot
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Confirmation Card / Live Capacity Side Panel */}
        <div className="space-y-6 lg:col-span-5">
          {confirmation ? (
            <div className="rounded-xl border border-emerald-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Slot Allocation Confirmed
                    </h3>
                    <p className="font-mono text-xs text-slate-500">
                      Ticket #{confirmation.sessionId}
                    </p>
                  </div>
                </div>
                <SessionStatusBadge status={confirmation.status} />
              </div>

              <div className="mt-5 rounded-xl bg-emerald-50/70 p-4 text-center ring-1 ring-emerald-200/80">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  Allocated Parking Slot
                </p>
                <p className="mt-1 font-mono text-3xl font-bold text-emerald-900">
                  {confirmation.slotNumber}
                </p>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-100 p-3">
                  <dt className="text-slate-500">Vehicle Number</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    {confirmation.vehicleNumber}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 p-3">
                  <dt className="text-slate-500">Vehicle Type</dt>
                  <dd className="mt-1">
                    <VehicleTypeBadge type={confirmation.vehicleType} />
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 p-3">
                  <dt className="flex items-center gap-1 text-slate-500">
                    <Clock className="h-3 w-3" /> Entry Date
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {formatDate(confirmation.entryTime)}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 p-3">
                  <dt className="flex items-center gap-1 text-slate-500">
                    <Clock className="h-3 w-3" /> Entry Time
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                    {formatTime(confirmation.entryTime)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link
                  to="/slots"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  View on Slot Map
                </Link>
                <Link
                  to="/vehicles"
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Parked Vehicles
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-semibold text-slate-900">
                Available Bays by Category
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Live slot counts ready for check-in allocation
              </p>

              <div className="mt-4 space-y-2.5">
                {(['BIKE', 'CAR', 'SUV', 'TRUCK'] as VehicleType[]).map(
                  (type) => {
                    const count = availableByType[type];
                    return (
                      <div
                        key={type}
                        className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                      >
                        <span className="text-xs font-medium text-slate-700">
                          {VEHICLE_TYPE_LABELS[type]}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                            count === 0
                              ? 'bg-rose-50 text-rose-700'
                              : count <= 2
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {count} available
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
