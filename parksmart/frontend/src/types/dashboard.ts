import type { ParkedVehicle, VehicleType } from './parking';

export type RevenuePeriod = 'WEEKLY' | 'MONTHLY';

export interface VehicleTypeAvailability {
  vehicleType: VehicleType;
  total: number;
  available: number;
  occupied: number;
}

export interface DashboardSummary {
  totalSlots: number;
  availableSlots: number;
  occupiedSlots: number;
  occupancyPercentage: number;
  todayEarnings: number;
  earningsChangePercent: number;
  availabilityByType: VehicleTypeAvailability[];
  recentVehicles: ParkedVehicle[];
}

export interface RevenuePoint {
  label: string;
  date: string;
  earnings: number;
  sessions: number;
}

export interface RevenueOverviewResponse {
  period: RevenuePeriod;
  totalEarnings: number;
  points: RevenuePoint[];
}

export interface DailyEarningRow {
  date: string;
  sessions: number;
  revenue: number;
  avgDurationMinutes: number;
}

export interface VehicleTypeRevenue {
  vehicleType: VehicleType;
  sessions: number;
  revenue: number;
  sharePercent: number;
}

export interface EarningsReportResponse {
  todayEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  completedSessions: number;
  averageSessionFee: number;
  dailyBreakdown: DailyEarningRow[];
  revenueByVehicleType: VehicleTypeRevenue[];
  chartPoints: RevenuePoint[];
}

export interface ParkingRateConfig {
  vehicleType: VehicleType;
  hourlyRate: number;
  minimumFee: number;
  gracePeriodMinutes: number;
}

export interface VehicleCategoryConfig {
  vehicleType: VehicleType;
  label: string;
  slotPrefix: string;
  enabled: boolean;
  totalCapacity: number;
}

export interface FacilityConfig {
  facilityName: string;
  address: string;
  currency: string;
  totalFloors: number;
  openingHours: string;
}

export interface AdminProfile {
  name: string;
  email: string;
  role: string;
  phone: string;
  shift: string;
}

export interface SettingsConfigResponse {
  facility: FacilityConfig;
  categories: VehicleCategoryConfig[];
  rates: ParkingRateConfig[];
  profile: AdminProfile;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'success';
  read: boolean;
}
