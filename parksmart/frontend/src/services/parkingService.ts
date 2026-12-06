import { apiClient, buildQueryString, USE_MOCK_API } from './api';
import { mockDatabase } from './mockDatabase';
import type {
  CalculateFeeRequest,
  ConfirmExitRequest,
  ConfirmExitResponse,
  FeeCalculationResponse,
  HistoryQueryParams,
  PaginatedResponse,
  ParkedVehicle,
  ParkingHistorySession,
  ParkingSlot,
  VehicleEntryRequest,
  VehicleEntryResponse,
} from '../types/parking';

export const parkingService = {
  getSlots(): Promise<ParkingSlot[]> {
    if (USE_MOCK_API) {
      return mockDatabase.getSlots();
    }
    return apiClient.get<ParkingSlot[]>('/slots');
  },

  allocateSlot(payload: VehicleEntryRequest): Promise<VehicleEntryResponse> {
    if (USE_MOCK_API) {
      return mockDatabase.allocateSlot(payload);
    }
    return apiClient.post<VehicleEntryResponse, VehicleEntryRequest>(
      '/parking/entry',
      payload
    );
  },

  calculateExitFee(payload: CalculateFeeRequest): Promise<FeeCalculationResponse> {
    if (USE_MOCK_API) {
      return mockDatabase.calculateExitFee(payload);
    }
    return apiClient.post<FeeCalculationResponse, CalculateFeeRequest>(
      '/parking/exit/calculate',
      payload
    );
  },

  confirmVehicleExit(payload: ConfirmExitRequest): Promise<ConfirmExitResponse> {
    if (USE_MOCK_API) {
      return mockDatabase.confirmVehicleExit(payload);
    }
    return apiClient.post<ConfirmExitResponse, ConfirmExitRequest>(
      '/parking/exit/confirm',
      payload
    );
  },

  getParkedVehicles(): Promise<ParkedVehicle[]> {
    if (USE_MOCK_API) {
      return mockDatabase.getParkedVehicles();
    }
    return apiClient.get<ParkedVehicle[]>('/parking/active');
  },

  getParkingHistory(
    params: HistoryQueryParams = {}
  ): Promise<PaginatedResponse<ParkingHistorySession>> {
    if (USE_MOCK_API) {
      return mockDatabase.getParkingHistory(params);
    }
    const qs = buildQueryString({
      search: params.search,
      startDate: params.startDate,
      endDate: params.endDate,
      sortOrder: params.sortOrder,
      page: params.page,
      pageSize: params.pageSize,
    });
    return apiClient.get<PaginatedResponse<ParkingHistorySession>>(
      `/parking/history${qs}`
    );
  },
};
