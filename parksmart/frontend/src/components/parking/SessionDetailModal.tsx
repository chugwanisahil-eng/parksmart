import { CheckCircle2, Clock, Hash, MapPin, Receipt, X } from 'lucide-react';
import type { ParkingHistorySession } from '../../types/parking';
import {
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
} from '../../utils/formatters';
import { SessionStatusBadge, VehicleTypeBadge } from '../common/StatusBadge';

interface SessionDetailModalProps {
  session: ParkingHistorySession | null;
  onClose: () => void;
}

export function SessionDetailModal({
  session,
  onClose,
}: SessionDetailModalProps) {
  if (!session) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <h3
                id="session-modal-title"
                className="text-sm font-semibold text-slate-900"
              >
                Parking Session Receipt
              </h3>
              <p className="font-mono text-xs text-slate-500">
                {session.sessionId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Vehicle Registration
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                {session.vehicleNumber}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <VehicleTypeBadge type={session.vehicleType} />
              <SessionStatusBadge status={session.status} />
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-100 p-3">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> Assigned Slot
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                {session.slotNumber}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 p-3">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <Clock className="h-3.5 w-3.5" /> Duration
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {formatDuration(session.durationMinutes)} ({session.billableHours}h billed)
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 p-3">
              <dt className="text-slate-500">Entry Timestamp</dt>
              <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                {formatDate(session.entryTime)} • {formatTime(session.entryTime)}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 p-3">
              <dt className="text-slate-500">Exit Timestamp</dt>
              <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                {formatDate(session.exitTime)} • {formatTime(session.exitTime)}
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3.5 ring-1 ring-emerald-200">
            <div className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-semibold">Total Amount Paid</span>
            </div>
            <span className="text-xl font-bold text-emerald-700 tabular-nums">
              {formatCurrency(session.amountPaid)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <Hash className="h-3 w-3" /> Authoritative server settlement
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
