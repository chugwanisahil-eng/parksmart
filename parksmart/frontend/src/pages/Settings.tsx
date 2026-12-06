import { useEffect, useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  DollarSign,
  Layers,
  Save,
  UserCircle,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { ApiClientError } from '../services/api';
import type { SettingsConfigResponse } from '../types/dashboard';
import { VEHICLE_TYPE_LABELS } from '../utils/formatters';
import { useAsync } from '../hooks/useAsync';
import { ErrorAlert, LoadingSpinner } from '../components/common/FeedbackStates';
import { VehicleTypeBadge } from '../components/common/StatusBadge';
import type { LayoutContextValue } from '../components/layout/AppLayout';

type SettingsTab = 'facility' | 'categories' | 'rates' | 'profile';

export default function Settings() {
  const { setProfile } = useOutletContext<LayoutContextValue>();
  const [activeTab, setActiveTab] = useState<SettingsTab>('facility');
  const [formState, setFormState] = useState<SettingsConfigResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const settingsQuery = useAsync(() => dashboardService.getSettings(), []);

  useEffect(() => {
    if (settingsQuery.data) {
      setFormState(structuredClone(settingsQuery.data));
    }
  }, [settingsQuery.data]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!formState) return;
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const updated = await dashboardService.updateSettings(formState);
      setFormState(updated);
      setProfile(updated.profile);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      const message =
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : 'Failed to save configuration.';
      setSaveError(message);
    } finally {
      setSaving(false);
    }
  };

  if (settingsQuery.loading && !formState) {
    return <LoadingSpinner label="Loading facility settings..." />;
  }

  if (settingsQuery.error) {
    return (
      <ErrorAlert
        message={settingsQuery.error}
        onRetry={() => void settingsQuery.refetch()}
      />
    );
  }

  if (!formState) return null;

  const tabs: { key: SettingsTab; label: string; icon: typeof Building2 }[] = [
    { key: 'facility', label: 'Parking Slot Info', icon: Building2 },
    { key: 'categories', label: 'Vehicle Categories', icon: Layers },
    { key: 'rates', label: 'Parking Rates', icon: DollarSign },
    { key: 'profile', label: 'Admin Profile', icon: UserCircle },
  ];

  return (
    <div className="space-y-6">
      {saveSuccess && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Configuration updated successfully.</span>
        </div>
      )}

      {saveError && <ErrorAlert message={saveError} />}

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
      >
        {/* 1. Facility & Slot Info */}
        {activeTab === 'facility' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Parking Facility & Slot Configuration
              </h2>
              <p className="text-xs text-slate-500">
                General facility metadata and slot structure displayed across ParkSmart
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Facility Name
                </label>
                <input
                  type="text"
                  value={formState.facility.facilityName}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      facility: {
                        ...formState.facility,
                        facilityName: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Operating Hours
                </label>
                <input
                  type="text"
                  value={formState.facility.openingHours}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      facility: {
                        ...formState.facility,
                        openingHours: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Facility Address
                </label>
                <input
                  type="text"
                  value={formState.facility.address}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      facility: {
                        ...formState.facility,
                        address: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Total Levels / Floors
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={formState.facility.totalFloors}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      facility: {
                        ...formState.facility,
                        totalFloors: Number(e.target.value) || 1,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Billing Currency
                </label>
                <select
                  value={formState.facility.currency}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      facility: {
                        ...formState.facility,
                        currency: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* 2. Vehicle Categories */}
        {activeTab === 'categories' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Vehicle Categories & Bay Allocation
              </h2>
              <p className="text-xs text-slate-500">
                Configure supported vehicle classes, bay prefixes, and target capacities
              </p>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
              {formState.categories.map((cat, idx) => (
                <div
                  key={cat.vehicleType}
                  className="grid grid-cols-1 items-center gap-4 p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <VehicleTypeBadge type={cat.vehicleType} />
                    <p className="mt-1 text-xs text-slate-500">{cat.label}</p>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-slate-500">
                      Slot Prefix
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={cat.slotPrefix}
                      onChange={(e) => {
                        const updated = [...formState.categories];
                        updated[idx] = {
                          ...cat,
                          slotPrefix: e.target.value.toUpperCase(),
                        };
                        setFormState({ ...formState, categories: updated });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs font-semibold uppercase focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-slate-500">
                      Target Capacity
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={cat.totalCapacity}
                      onChange={(e) => {
                        const updated = [...formState.categories];
                        updated[idx] = {
                          ...cat,
                          totalCapacity: Number(e.target.value) || 1,
                        };
                        setFormState({ ...formState, categories: updated });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs tabular-nums focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end sm:col-span-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={cat.enabled}
                        onChange={(e) => {
                          const updated = [...formState.categories];
                          updated[idx] = { ...cat, enabled: e.target.checked };
                          setFormState({ ...formState, categories: updated });
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      Enabled
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Parking Rates */}
        {activeTab === 'rates' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Parking Tariff Rates
              </h2>
              <p className="text-xs text-slate-500">
                Tariff parameters sent to the backend billing engine (server remains authoritative during exit settlement)
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Vehicle Type</th>
                    <th className="px-4 py-3">
                      Hourly Rate ({formState.facility.currency})
                    </th>
                    <th className="px-4 py-3">
                      Minimum Fee ({formState.facility.currency})
                    </th>
                    <th className="px-4 py-3">Grace Period (mins)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {formState.rates.map((rate, idx) => (
                    <tr key={rate.vehicleType}>
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold text-slate-900">
                          {VEHICLE_TYPE_LABELS[rate.vehicleType]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          value={rate.hourlyRate}
                          onChange={(e) => {
                            const updated = [...formState.rates];
                            updated[idx] = {
                              ...rate,
                              hourlyRate: Number(e.target.value) || 0,
                            };
                            setFormState({ ...formState, rates: updated });
                          }}
                          className="w-28 rounded-lg border border-slate-200 px-3 py-1.5 text-xs tabular-nums focus:border-blue-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          value={rate.minimumFee}
                          onChange={(e) => {
                            const updated = [...formState.rates];
                            updated[idx] = {
                              ...rate,
                              minimumFee: Number(e.target.value) || 0,
                            };
                            setFormState({ ...formState, rates: updated });
                          }}
                          className="w-28 rounded-lg border border-slate-200 px-3 py-1.5 text-xs tabular-nums focus:border-blue-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          max={60}
                          value={rate.gracePeriodMinutes}
                          onChange={(e) => {
                            const updated = [...formState.rates];
                            updated[idx] = {
                              ...rate,
                              gracePeriodMinutes: Number(e.target.value) || 0,
                            };
                            setFormState({ ...formState, rates: updated });
                          }}
                          className="w-28 rounded-lg border border-slate-200 px-3 py-1.5 text-xs tabular-nums focus:border-blue-500 focus:outline-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Admin Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Administrator Profile
              </h2>
              <p className="text-xs text-slate-500">
                Operator details shown in the navigation sidebar and header
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formState.profile.name}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      profile: { ...formState.profile, name: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formState.profile.email}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      profile: { ...formState.profile, email: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Role Title
                </label>
                <input
                  type="text"
                  value={formState.profile.role}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      profile: { ...formState.profile, role: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={formState.profile.phone}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      profile: { ...formState.profile, phone: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Assigned Shift
                </label>
                <input
                  type="text"
                  value={formState.profile.shift}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      profile: { ...formState.profile, shift: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
