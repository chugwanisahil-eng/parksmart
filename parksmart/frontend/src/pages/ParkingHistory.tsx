import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  X,
} from 'lucide-react';
import { parkingService } from '../services/parkingService';
import type { ParkingHistorySession } from '../types/parking';
import {
  formatCurrency,
  formatDateTime,
  formatDuration,
} from '../utils/formatters';
import { useAsync } from '../hooks/useAsync';
import {
  EmptyState,
  ErrorAlert,
  LoadingSpinner,
} from '../components/common/FeedbackStates';
import { VehicleTypeBadge } from '../components/common/StatusBadge';
import { SessionDetailModal } from '../components/parking/SessionDetailModal';
import type { LayoutContextValue } from '../components/layout/AppLayout';

const PAGE_SIZE = 7;

export default function ParkingHistory() {
  const { searchQuery, setSearchQuery } = useOutletContext<LayoutContextValue>();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [selectedSession, setSelectedSession] =
    useState<ParkingHistorySession | null>(null);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, startDate, endDate, sortOrder]);

  const historyQuery = useAsync(
    () =>
      parkingService.getParkingHistory({
        search: searchQuery,
        startDate,
        endDate,
        sortOrder,
        page,
        pageSize: PAGE_SIZE,
      }),
    [searchQuery, startDate, endDate, sortOrder, page]
  );

  const hasFilters = Boolean(searchQuery || startDate || endDate);

  return (
    <div className="space-y-6">
      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="history-search"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Registration / Session ID
            </label>
            <div className="relative mt-1 w-60">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="history-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. CA-502-HND"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="history-start-date"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              From Date
            </label>
            <input
              id="history-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="history-end-date"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              To Date
            </label>
            <input
              id="history-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStartDate('');
                setEndDate('');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() =>
            setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
          Date: {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
        </button>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        {historyQuery.loading && !historyQuery.data ? (
          <LoadingSpinner label="Loading completed sessions..." />
        ) : historyQuery.error ? (
          <div className="p-5">
            <ErrorAlert
              message={historyQuery.error}
              onRetry={() => void historyQuery.refetch()}
            />
          </div>
        ) : !historyQuery.data || historyQuery.data.items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No completed sessions found"
              description="Adjust your search query or date range filter to view parking history records."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Session ID</th>
                    <th className="px-4 py-3.5">Vehicle Number</th>
                    <th className="px-4 py-3.5">Vehicle Type</th>
                    <th className="px-4 py-3.5">Parking Slot</th>
                    <th className="px-4 py-3.5">Entry Time</th>
                    <th className="px-4 py-3.5">Exit Time</th>
                    <th className="px-4 py-3.5">Duration</th>
                    <th className="px-4 py-3.5">Amount Paid</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historyQuery.data.items.map((session) => (
                    <tr
                      key={session.sessionId}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-500">
                        {session.sessionId}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-900">
                        {session.vehicleNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <VehicleTypeBadge type={session.vehicleType} />
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                          {session.slotNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                        {formatDateTime(session.entryTime)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                        {formatDateTime(session.exitTime)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-700 tabular-nums">
                        {formatDuration(session.durationMinutes)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-emerald-700 tabular-nums">
                        {formatCurrency(session.amountPaid)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedSession(session)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-blue-600"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-3">
              <p className="text-xs text-slate-500 tabular-nums">
                Page {historyQuery.data.page} of {historyQuery.data.totalPages} •{' '}
                {historyQuery.data.totalItems} total sessions
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={historyQuery.data.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                {Array.from(
                  { length: historyQuery.data.totalPages },
                  (_, idx) => idx + 1
                ).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`h-7 min-w-7 rounded-lg px-2 text-xs font-semibold tabular-nums transition ${
                      pageNum === historyQuery.data?.page
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={
                    historyQuery.data.page >= historyQuery.data.totalPages
                  }
                  onClick={() =>
                    setPage((p) =>
                      Math.min(historyQuery.data?.totalPages ?? p, p + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <SessionDetailModal
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
      />
    </div>
  );
}
