export type VehicleType = 'BIKE' | 'CAR' | 'SUV' | 'TRUCK';

export type SlotStatus = 'AVAILABLE' | 'OCCUPIED';

export type SessionStatus = 'PARKED' | 'COMPLETED';

export interface ParkingSlot {
  id: number;
  slotNumber: string;
  floor: string;
  zone: string;
  vehicleType: VehicleType;
  status: SlotStatus;
  currentVehicleNumber: string | null;
  occupiedSince: string | null;
}

export interface ParkedVehicle {
  sessionId: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  slotNumber: string;
  entryTime: string;
  durationMinutes: number;
  status: SessionStatus;
}

export interface ParkingHistorySession {
  sessionId: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  slotNumber: string;
  entryTime: string;
  exitTime: string;
  durationMinutes: number;
  billableHours: number;
  amountPaid: number;
  status: 'COMPLETED';
}

export interface VehicleEntryRequest {
  vehicleNumber: string;
  vehicleType: VehicleType;
}

export interface VehicleEntryResponse {
  sessionId: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  slotNumber: string;
  entryTime: string;
  status: SessionStatus;
}

export interface CalculateFeeRequest {
  vehicleNumber: string;
}

/**
 * Fee calculation is always authored by the backend.
 * The frontend treats totalFee and billableHours as read-only server responses.
 */
export interface FeeCalculationResponse {
  sessionId: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  slotNumber: string;
  entryTime: string;
  exitTime: string;
  durationMinutes: number;
  billableHours: number;
  hourlyRate: number;
  totalFee: number;
  currency: string;
}

export interface ConfirmExitRequest {
  sessionId: string;
  vehicleNumber: string;
}

export interface ConfirmExitResponse {
  sessionId: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  slotNumber: string;
  entryTime: string;
  exitTime: string;
  durationMinutes: number;
  billableHours: number;
  amountPaid: number;
  status: 'COMPLETED';
}

export interface HistoryQueryParams {
  search?: string;
  startDate?: string;
  endDate?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalItems: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  timestamp: string;
}
