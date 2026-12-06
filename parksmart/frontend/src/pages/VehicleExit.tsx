import { useEffect, useState, type FormEvent } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Clock,
  CreditCard,
  LogOut,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { parkingService } from '../services/parkingService';
import { ApiClientError } from '../services/api';
import type {
  ConfirmExitResponse,
  FeeCalculationResponse,
} from '../types/parking';
import {
  formatCurrency,
  formatDateTime,
  formatDuration,
} from '../utils/formatters';
import {
  normalizeVehicleNumber,
  validateVehicleNumber,
} from '../utils/validation';
import { useAsync } from '../hooks/useAsync';
import { VehicleTypeBadge } from '../components/common/StatusBadge';
import type { LayoutContextValue } from '../components/layout/AppLayout';

export default function VehicleExit() {
  const { refreshNotifications } = useOutletContext<LayoutContextValue>();
  const [searchParams] = useSearchParams();

  const [vehicleNumber, setVehicleNumber] = useState(
    searchParams.get('plate') ?? ''
  );
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const [feePreview, setFeePreview] = useState<FeeCalculationResponse | null>(
    null
  );
  const [exitReceipt, setExitReceipt] = useState<ConfirmExitResponse | null>(
    null
  );

  const activeQuery = useAsync(() => parkingService.getParkedVehicles(), []);

  useEffect(() => {
    const initialPlate = searchParams.get('plate');
    if (initialPlate) {
      setVehicleNumber(initialPlate.toUpperCase());
    }
  }, [searchParams]);

  const handleCalculateFee = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setFieldError(null);
    setExitReceipt(null);

    const plateError = validateVehicleNumber(vehicleNumber);
    if (plateError) {
      setFieldError(plateError);
      return;
    }

    setCalculating(true);
    try {
      const response = await parkingService.calculateExitFee({
        vehicleNumber: normalizeVehicleNumber(vehicleNumber),
      });
      setFeePreview(response);
    } catch (err) {
      setFeePreview(null);
      const message =
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : 'Unable to calculate parking fee.';
      setApiError(message);
    } finally {
      setCalculating(false);
    }
  };

  const handleConfirmExit = async () => {
    if (!feePreview) return;
    setApiError(null);
    setConfirming(true);

    try {
      // Only send sessionId + vehicleNumber; backend computes authoritative settlement fee.
      const receipt = await parkingService.confirmVehicleExit({
        sessionId: feePreview.sessionId,
        vehicleNumber: feePreview.vehicleNumber,
      });
      setExitReceipt(receipt);
      setFeePreview(null);
      setVehicleNumber('');
      refreshNotifications();
      void activeQuery.refetch();
    } catch (err) {
      const message =
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : 'Failed to complete vehicle exit.';
      setApiError(message);
    } finally {
      setConfirming(false);
    }
  };

  const quickPickVehicles = (activeQuery.data ?? []).slice(0, 5);

  return (
    <div className="space-y-6">
      {exitReceipt && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">
                Vehicle {exitReceipt.vehicleNumber} exited slot{' '}
                {exitReceipt.slotNumber}
              </p>
              <p className="text-xs text-emerald-700">
                Session {exitReceipt.sessionId} settled • Total paid:{' '}
                <strong className="tabular-nums">
                  {formatCurrency(exitReceipt.amountPaid)}
                </strong>
              </p>
            </div>
          </div>
          <Link
            to="/history"
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
          >
            View in History
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Lookup Form */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <LogOut className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Vehicle Checkout Lookup
                </h2>
                <p className="text-xs text-slate-500">
                  Look up active session & retrieve server-calculated parking fee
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

            <form onSubmit={handleCalculateFee} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="exit-vehicle-number"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Vehicle Registration Number
                </label>
                <input
                  id="exit-vehicle-number"
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => {
                    setVehicleNumber(e.target.value.toUpperCase());
                    if (fieldError) setFieldError(null);
                    if (apiError) setApiError(null);
                  }}
                  placeholder="e.g. CA-842-KLM"
                  autoComplete="off"
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold tracking-wide text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              {fieldError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {fieldError}
                </p>
              )}

              <button
                type="submit"
                disabled={calculating}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {calculating ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Calculating Fee...
                  </>
                ) : (
                  <>
                    <Calculator className="h-4 w-4" />
                    Calculate Parking Fee
                  </>
                )}
              </button>
            </form>

            {/* Quick-select parked vehicles */}
            {quickPickVehicles.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Currently Parked (Quick Select)
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {quickPickVehicles.map((v) => (
                    <button
                      key={v.sessionId}
                      type="button"
                      onClick={() => {
                        setVehicleNumber(v.vehicleNumber);
                        setFieldError(null);
                        setApiError(null);
                      }}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {v.vehicleNumber}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment Summary Card */}
        <div className="lg:col-span-7">
          {feePreview ? (
            <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Payment Summary
                    </h3>
                    <p className="font-mono text-xs text-slate-500">
                      Session {feePreview.sessionId}
                    </p>
                  </div>
                </div>
                <VehicleTypeBadge type={feePreview.vehicleType} />
              </div>

              <div className="space-y-5 p-6">
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5">
                    <dt className="text-xs text-slate-500">Vehicle Number</dt>
                    <dd className="mt-1 font-mono text-base font-bold text-slate-900">
                      {feePreview.vehicleNumber}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5">
                    <dt className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> Assigned Slot
                    </dt>
                    <dd className="mt-1 font-mono text-base font-bold text-slate-900">
                      {feePreview.slotNumber}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 p-3.5">
                    <dt className="text-xs text-slate-500">Entry Time</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900 tabular-nums">
                      {formatDateTime(feePreview.entryTime)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 p-3.5">
                    <dt className="text-xs text-slate-500">Exit Time</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900 tabular-nums">
                      {formatDateTime(feePreview.exitTime)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 p-3.5">
                    <dt className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> Total Parking Duration
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                      {formatDuration(feePreview.durationMinutes)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 p-3.5">
                    <dt className="text-xs text-slate-500">Billable Hours</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                      {feePreview.billableHours}{' '}
                      {feePreview.billableHours === 1 ? 'hour' : 'hours'} (
                      {formatCurrency(feePreview.hourlyRate, feePreview.currency)}
                      /hr)
                    </dd>
                  </div>
                </dl>

                {/* Total Fee Highlight Box */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-900 px-5 py-4 text-white">
                  <div>
                    <p className="text-xs font-medium text-slate-300">
                      Total Parking Fee
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Server-calculated tariff (authoritative on checkout)
                    </p>
                  </div>
                  <p className="text-3xl font-bold tracking-tight tabular-nums">
                    {formatCurrency(feePreview.totalFee, feePreview.currency)}
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-amber-50/70 px-3.5 py-2.5 text-[11px] text-amber-800 ring-1 ring-amber-200/80">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>
                    Final settlement fee is verified by the Spring Boot backend
                    at the moment exit is confirmed.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmExit}
                  disabled={confirming}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {confirming ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Confirming Exit...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm Vehicle Exit
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                No Checkout Session Selected
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Enter a parked vehicle&apos;s registration number and click{' '}
                <strong>Calculate Parking Fee</strong> to preview duration and
                billable amount.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
