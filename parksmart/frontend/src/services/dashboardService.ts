import { apiClient, buildQueryString, USE_MOCK_API } from './api';
import { mockDatabase } from './mockDatabase';
import type {
  DashboardSummary,
  EarningsReportResponse,
  NotificationItem,
  RevenueOverviewResponse,
  RevenuePeriod,
  SettingsConfigResponse,
} from '../types/dashboard';

export const dashboardService = {
  getSummary(): Promise<DashboardSummary> {
    if (USE_MOCK_API) {
      return mockDatabase.getDashboardSummary();
    }
    return apiClient.get<DashboardSummary>('/dashboard/summary');
  },

  getRevenueOverview(period: RevenuePeriod): Promise<RevenueOverviewResponse> {
    if (USE_MOCK_API) {
      return mockDatabase.getRevenueOverview(period);
    }
    return apiClient.get<RevenueOverviewResponse>(
      `/dashboard/revenue${buildQueryString({ period })}`
    );
  },

  getEarningsReport(
    startDate?: string,
    endDate?: string
  ): Promise<EarningsReportResponse> {
    if (USE_MOCK_API) {
      return mockDatabase.getEarningsReport(startDate, endDate);
    }
    return apiClient.get<EarningsReportResponse>(
      `/reports/earnings${buildQueryString({ startDate, endDate })}`
    );
  },

  getSettings(): Promise<SettingsConfigResponse> {
    if (USE_MOCK_API) {
      return mockDatabase.getSettings();
    }
    return apiClient.get<SettingsConfigResponse>('/settings');
  },

  updateSettings(
    payload: SettingsConfigResponse
  ): Promise<SettingsConfigResponse> {
    if (USE_MOCK_API) {
      return mockDatabase.updateSettings(payload);
    }
    return apiClient.put<SettingsConfigResponse, SettingsConfigResponse>(
      '/settings',
      payload
    );
  },

  getNotifications(): Promise<NotificationItem[]> {
    if (USE_MOCK_API) {
      return mockDatabase.getNotifications();
    }
    return apiClient.get<NotificationItem[]>('/notifications');
  },

  markAllNotificationsRead(): Promise<NotificationItem[]> {
    if (USE_MOCK_API) {
      return mockDatabase.markAllNotificationsRead();
    }
    return apiClient.patch<NotificationItem[]>('/notifications/read-all');
  },
};
