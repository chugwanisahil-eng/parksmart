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
  VehicleType,
} from '../types/parking';
import type {
  DailyEarningRow,
  DashboardSummary,
  EarningsReportResponse,
  NotificationItem,
  RevenueOverviewResponse,
  RevenuePeriod,
  RevenuePoint,
  SettingsConfigResponse,
  VehicleTypeAvailability,
  VehicleTypeRevenue,
} from '../types/dashboard';
import { ApiClientError } from './api';
import { normalizeVehicleNumber } from '../utils/validation';

const delay = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms));

function minutesAgoISO(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

function daysAgoDateStr(days: number): string {
  const d = new Date(Date.now() - days * 86_400_000);
  return d.toISOString().slice(0, 10);
}

function daysAgoTimeISO(days: number, hour: number, minute: number): string {
  const d = new Date(Date.now() - days * 86_400_000);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

// Initial rate table (used only inside the mock backend simulation)
const mockSettings: SettingsConfigResponse = {
  facility: {
    facilityName: 'ParkSmart Central Plaza',
    address: '420 Innovation Drive, Downtown District',
    currency: 'USD',
    totalFloors: 3,
    openingHours: '24/7 Automated Access',
  },
  categories: [
    { vehicleType: 'BIKE', label: 'Bike / Two-Wheeler', slotPrefix: 'B', enabled: true, totalCapacity: 10 },
    { vehicleType: 'CAR', label: 'Car / Sedan', slotPrefix: 'C', enabled: true, totalCapacity: 16 },
    { vehicleType: 'SUV', label: 'SUV / Crossover', slotPrefix: 'S', enabled: true, totalCapacity: 10 },
    { vehicleType: 'TRUCK', label: 'Truck / Commercial', slotPrefix: 'T', enabled: true, totalCapacity: 4 },
  ],
  rates: [
    { vehicleType: 'BIKE', hourlyRate: 2.0, minimumFee: 2.0, gracePeriodMinutes: 15 },
    { vehicleType: 'CAR', hourlyRate: 5.0, minimumFee: 5.0, gracePeriodMinutes: 15 },
    { vehicleType: 'SUV', hourlyRate: 7.0, minimumFee: 7.0, gracePeriodMinutes: 15 },
    { vehicleType: 'TRUCK', hourlyRate: 12.0, minimumFee: 12.0, gracePeriodMinutes: 10 },
  ],
  profile: {
    name: 'Alex Morgan',
    email: 'alex.morgan@parksmart.io',
    role: 'Facility Administrator',
    phone: '+1 (415) 890-4421',
    shift: 'Day Shift (07:00 – 19:00)',
  },
};

interface ActiveSessionInternal {
  sessionId: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  slotNumber: string;
  entryTime: string;
}

const initialActiveSessions: ActiveSessionInternal[] = [
  { sessionId: 'PS-2026-0912', vehicleNumber: 'CA-842-KLM', vehicleType: 'CAR', slotNumber: 'C-01', entryTime: minutesAgoISO(142) },
  { sessionId: 'PS-2026-0913', vehicleNumber: 'NY-519-TRX', vehicleType: 'SUV', slotNumber: 'S-02', entryTime: minutesAgoISO(95) },
  { sessionId: 'PS-2026-0914', vehicleNumber: 'CA-220-BKE', vehicleType: 'BIKE', slotNumber: 'B-01', entryTime: minutesAgoISO(64) },
  { sessionId: 'PS-2026-0915', vehicleNumber: 'TX-901-HVY', vehicleType: 'TRUCK', slotNumber: 'T-01', entryTime: minutesAgoISO(210) },
  { sessionId: 'PS-2026-0916', vehicleNumber: 'WA-731-SDN', vehicleType: 'CAR', slotNumber: 'C-03', entryTime: minutesAgoISO(48) },
  { sessionId: 'PS-2026-0917', vehicleNumber: 'CA-418-EVX', vehicleType: 'CAR', slotNumber: 'C-04', entryTime: minutesAgoISO(185) },
  { sessionId: 'PS-2026-0918', vehicleNumber: 'OR-602-MOTO', vehicleType: 'BIKE', slotNumber: 'B-03', entryTime: minutesAgoISO(31) },
  { sessionId: 'PS-2026-0919', vehicleNumber: 'NV-339-SUV', vehicleType: 'SUV', slotNumber: 'S-04', entryTime: minutesAgoISO(120) },
  { sessionId: 'PS-2026-0920', vehicleNumber: 'AZ-112-CAR', vehicleType: 'CAR', slotNumber: 'C-06', entryTime: minutesAgoISO(75) },
  { sessionId: 'PS-2026-0921', vehicleNumber: 'CA-955-PRO', vehicleType: 'CAR', slotNumber: 'C-08', entryTime: minutesAgoISO(19) },
  { sessionId: 'PS-2026-0922', vehicleNumber: 'IL-480-CRV', vehicleType: 'SUV', slotNumber: 'S-05', entryTime: minutesAgoISO(260) },
  { sessionId: 'PS-2026-0923', vehicleNumber: 'FL-774-LOG', vehicleType: 'TRUCK', slotNumber: 'T-03', entryTime: minutesAgoISO(155) },
  { sessionId: 'PS-2026-0924', vehicleNumber: 'CA-309-SCO', vehicleType: 'BIKE', slotNumber: 'B-05', entryTime: minutesAgoISO(88) },
  { sessionId: 'PS-2026-0925', vehicleNumber: 'CA-614-SED', vehicleType: 'CAR', slotNumber: 'C-11', entryTime: minutesAgoISO(110) },
];

function buildInitialSlots(): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  let idCounter = 1;

  const specs: { type: VehicleType; prefix: string; count: number; floor: string; zone: string }[] = [
    { type: 'BIKE', prefix: 'B', count: 10, floor: 'Ground', zone: 'Zone A • Two-Wheeler Bay' },
    { type: 'CAR', prefix: 'C', count: 16, floor: 'Level 1', zone: 'Zone B • Standard Sedan Deck' },
    { type: 'SUV', prefix: 'S', count: 10, floor: 'Level 2', zone: 'Zone C • Wide SUV Deck' },
    { type: 'TRUCK', prefix: 'T', count: 4, floor: 'Ground', zone: 'Zone D • Commercial Heavy Bay' },
  ];

  for (const spec of specs) {
    for (let i = 1; i <= spec.count; i++) {
      const slotNumber = `${spec.prefix}-${String(i).padStart(2, '0')}`;
      const active = initialActiveSessions.find((s) => s.slotNumber === slotNumber);
      slots.push({
        id: idCounter++,
        slotNumber,
        floor: spec.floor,
        zone: spec.zone,
        vehicleType: spec.type,
        status: active ? 'OCCUPIED' : 'AVAILABLE',
        currentVehicleNumber: active ? active.vehicleNumber : null,
        occupiedSince: active ? active.entryTime : null,
      });
    }
  }
  return slots;
}

const mockSlots: ParkingSlot[] = buildInitialSlots();
const activeSessions: ActiveSessionInternal[] = [...initialActiveSessions];

const mockHistory: ParkingHistorySession[] = [
  {
    sessionId: 'PS-2026-0911',
    vehicleNumber: 'CA-502-HND',
    vehicleType: 'CAR',
    slotNumber: 'C-02',
    entryTime: daysAgoTimeISO(0, 8, 15),
    exitTime: daysAgoTimeISO(0, 11, 40),
    durationMinutes: 205,
    billableHours: 4,
    amountPaid: 20.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0910',
    vehicleNumber: 'NY-889-JEP',
    vehicleType: 'SUV',
    slotNumber: 'S-01',
    entryTime: daysAgoTimeISO(0, 9, 5),
    exitTime: daysAgoTimeISO(0, 12, 55),
    durationMinutes: 230,
    billableHours: 4,
    amountPaid: 28.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0909',
    vehicleNumber: 'TX-441-FRG',
    vehicleType: 'TRUCK',
    slotNumber: 'T-02',
    entryTime: daysAgoTimeISO(0, 7, 30),
    exitTime: daysAgoTimeISO(0, 11, 20),
    durationMinutes: 230,
    billableHours: 4,
    amountPaid: 48.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0908',
    vehicleNumber: 'CA-118-YMH',
    vehicleType: 'BIKE',
    slotNumber: 'B-02',
    entryTime: daysAgoTimeISO(0, 10, 10),
    exitTime: daysAgoTimeISO(0, 13, 0),
    durationMinutes: 170,
    billableHours: 3,
    amountPaid: 6.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0907',
    vehicleNumber: 'WA-643-TES',
    vehicleType: 'CAR',
    slotNumber: 'C-05',
    entryTime: daysAgoTimeISO(0, 11, 0),
    exitTime: daysAgoTimeISO(0, 14, 15),
    durationMinutes: 195,
    billableHours: 4,
    amountPaid: 20.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0906',
    vehicleNumber: 'CA-770-BMW',
    vehicleType: 'SUV',
    slotNumber: 'S-03',
    entryTime: daysAgoTimeISO(0, 6, 45),
    exitTime: daysAgoTimeISO(0, 12, 30),
    durationMinutes: 345,
    billableHours: 6,
    amountPaid: 42.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0905',
    vehicleNumber: 'OR-321-KIA',
    vehicleType: 'CAR',
    slotNumber: 'C-07',
    entryTime: daysAgoTimeISO(1, 13, 20),
    exitTime: daysAgoTimeISO(1, 17, 5),
    durationMinutes: 225,
    billableHours: 4,
    amountPaid: 20.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0904',
    vehicleNumber: 'NV-210-DUK',
    vehicleType: 'BIKE',
    slotNumber: 'B-04',
    entryTime: daysAgoTimeISO(1, 14, 10),
    exitTime: daysAgoTimeISO(1, 16, 45),
    durationMinutes: 155,
    billableHours: 3,
    amountPaid: 6.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0903',
    vehicleNumber: 'CA-908-FRD',
    vehicleType: 'TRUCK',
    slotNumber: 'T-04',
    entryTime: daysAgoTimeISO(1, 8, 0),
    exitTime: daysAgoTimeISO(1, 13, 45),
    durationMinutes: 345,
    billableHours: 6,
    amountPaid: 72.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0902',
    vehicleNumber: 'AZ-554-AUD',
    vehicleType: 'SUV',
    slotNumber: 'S-06',
    entryTime: daysAgoTimeISO(2, 10, 30),
    exitTime: daysAgoTimeISO(2, 15, 10),
    durationMinutes: 280,
    billableHours: 5,
    amountPaid: 35.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0901',
    vehicleNumber: 'CA-194-CIV',
    vehicleType: 'CAR',
    slotNumber: 'C-09',
    entryTime: daysAgoTimeISO(2, 9, 15),
    exitTime: daysAgoTimeISO(2, 12, 0),
    durationMinutes: 165,
    billableHours: 3,
    amountPaid: 15.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0900',
    vehicleNumber: 'WA-812-RV4',
    vehicleType: 'SUV',
    slotNumber: 'S-07',
    entryTime: daysAgoTimeISO(3, 11, 20),
    exitTime: daysAgoTimeISO(3, 16, 5),
    durationMinutes: 285,
    billableHours: 5,
    amountPaid: 35.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0899',
    vehicleNumber: 'CA-402-VSP',
    vehicleType: 'BIKE',
    slotNumber: 'B-06',
    entryTime: daysAgoTimeISO(4, 15, 0),
    exitTime: daysAgoTimeISO(4, 18, 25),
    durationMinutes: 205,
    billableHours: 4,
    amountPaid: 8.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0898',
    vehicleNumber: 'TX-619-VOL',
    vehicleType: 'TRUCK',
    slotNumber: 'T-01',
    entryTime: daysAgoTimeISO(5, 7, 45),
    exitTime: daysAgoTimeISO(5, 12, 30),
    durationMinutes: 285,
    billableHours: 5,
    amountPaid: 60.0,
    status: 'COMPLETED',
  },
  {
    sessionId: 'PS-2026-0897',
    vehicleNumber: 'CA-735-MZ3',
    vehicleType: 'CAR',
    slotNumber: 'C-10',
    entryTime: daysAgoTimeISO(6, 12, 10),
    exitTime: daysAgoTimeISO(6, 17, 40),
    durationMinutes: 330,
    billableHours: 6,
    amountPaid: 30.0,
    status: 'COMPLETED',
  },
];

let nextSessionCounter = 926;

const mockNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Heavy Bay Capacity Alert',
    message: 'Truck Zone D is at 50% capacity (2 of 4 bays occupied).',
    time: '8m ago',
    type: 'warning',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Vehicle Checked In',
    message: 'CA-955-PRO allocated to slot C-08 on Level 1.',
    time: '19m ago',
    type: 'info',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Session Completed',
    message: 'WA-643-TES exited C-05. Payment of $20.00 settled.',
    time: '42m ago',
    type: 'success',
    read: true,
  },
];

// Historical baseline revenue points for past days (combined with today's live mockHistory)
const historicalDailyRevenue: { daysAgo: number; baseRevenue: number; baseSessions: number; avgDuration: number }[] = [
  { daysAgo: 13, baseRevenue: 412, baseSessions: 22, avgDuration: 185 },
  { daysAgo: 12, baseRevenue: 389, baseSessions: 19, avgDuration: 192 },
  { daysAgo: 11, baseRevenue: 468, baseSessions: 25, avgDuration: 204 },
  { daysAgo: 10, baseRevenue: 520, baseSessions: 28, avgDuration: 210 },
  { daysAgo: 9, baseRevenue: 495, baseSessions: 24, avgDuration: 198 },
  { daysAgo: 8, baseRevenue: 344, baseSessions: 17, avgDuration: 175 },
  { daysAgo: 7, baseRevenue: 378, baseSessions: 20, avgDuration: 180 },
  { daysAgo: 6, baseRevenue: 455, baseSessions: 24, avgDuration: 202 },
  { daysAgo: 5, baseRevenue: 510, baseSessions: 27, avgDuration: 215 },
  { daysAgo: 4, baseRevenue: 482, baseSessions: 25, avgDuration: 190 },
  { daysAgo: 3, baseRevenue: 548, baseSessions: 29, avgDuration: 212 },
  { daysAgo: 2, baseRevenue: 430, baseSessions: 22, avgDuration: 195 },
  { daysAgo: 1, baseRevenue: 576, baseSessions: 31, avgDuration: 218 },
];

function computeTodayStats() {
  const todayStr = daysAgoDateStr(0);
  const todayCompleted = mockHistory.filter((h) => h.exitTime.slice(0, 10) === todayStr);
  const todayEarnings = todayCompleted.reduce((sum, item) => sum + item.amountPaid, 0);
  return { todayCompleted, todayEarnings };
}

function getDurationMinutes(entryISO: string, endISO?: string): number {
  const start = new Date(entryISO).getTime();
  const end = endISO ? new Date(endISO).getTime() : Date.now();
  return Math.max(1, Math.round((end - start) / 60_000));
}

function computeAuthoritativeFee(vehicleType: VehicleType, durationMinutes: number) {
  const rateCfg = mockSettings.rates.find((r) => r.vehicleType === vehicleType) ?? {
    vehicleType,
    hourlyRate: 5,
    minimumFee: 5,
    gracePeriodMinutes: 15,
  };
  const billableMinutes = Math.max(0, durationMinutes - rateCfg.gracePeriodMinutes);
  const billableHours = Math.max(1, Math.ceil(billableMinutes / 60));
  const totalFee = Math.max(rateCfg.minimumFee, billableHours * rateCfg.hourlyRate);
  return {
    billableHours,
    hourlyRate: rateCfg.hourlyRate,
    totalFee,
  };
}

export const mockDatabase = {
  async getSlots(): Promise<ParkingSlot[]> {
    await delay(200);
    return mockSlots.map((s) => ({ ...s }));
  },

  async getParkedVehicles(): Promise<ParkedVehicle[]> {
    await delay(220);
    return activeSessions
      .map((s) => ({
        sessionId: s.sessionId,
        vehicleNumber: s.vehicleNumber,
        vehicleType: s.vehicleType,
        slotNumber: s.slotNumber,
        entryTime: s.entryTime,
        durationMinutes: getDurationMinutes(s.entryTime),
        status: 'PARKED' as const,
      }))
      .sort((a, b) => new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime());
  },

  async allocateSlot(payload: VehicleEntryRequest): Promise<VehicleEntryResponse> {
    await delay(350);
    const normalizedPlate = normalizeVehicleNumber(payload.vehicleNumber);

    const alreadyParked = activeSessions.find(
      (s) => s.vehicleNumber.toUpperCase() === normalizedPlate
    );
    if (alreadyParked) {
      throw new ApiClientError(
        `Vehicle ${normalizedPlate} is already parked in slot ${alreadyParked.slotNumber}.`,
        409,
        'VEHICLE_ALREADY_PARKED'
      );
    }

    const freeSlot = mockSlots.find(
      (s) => s.vehicleType === payload.vehicleType && s.status === 'AVAILABLE'
    );
    if (!freeSlot) {
      throw new ApiClientError(
        `No available parking slots remaining for vehicle type ${payload.vehicleType}.`,
        409,
        'NO_SLOTS_AVAILABLE'
      );
    }

    const nowISO = new Date().toISOString();
    const sessionId = `PS-2026-0${nextSessionCounter++}`;

    freeSlot.status = 'OCCUPIED';
    freeSlot.currentVehicleNumber = normalizedPlate;
    freeSlot.occupiedSince = nowISO;

    const newSession: ActiveSessionInternal = {
      sessionId,
      vehicleNumber: normalizedPlate,
      vehicleType: payload.vehicleType,
      slotNumber: freeSlot.slotNumber,
      entryTime: nowISO,
    };
    activeSessions.unshift(newSession);

    mockNotifications.unshift({
      id: `notif-${Date.now()}`,
      title: 'Vehicle Checked In',
      message: `${normalizedPlate} allocated to slot ${freeSlot.slotNumber}.`,
      time: 'Just now',
      type: 'info',
      read: false,
    });

    return {
      sessionId,
      vehicleNumber: normalizedPlate,
      vehicleType: payload.vehicleType,
      slotNumber: freeSlot.slotNumber,
      entryTime: nowISO,
      status: 'PARKED',
    };
  },

  async calculateExitFee(payload: CalculateFeeRequest): Promise<FeeCalculationResponse> {
    await delay(300);
    const normalizedPlate = normalizeVehicleNumber(payload.vehicleNumber);
    const session = activeSessions.find(
      (s) => s.vehicleNumber.toUpperCase() === normalizedPlate
    );

    if (!session) {
      throw new ApiClientError(
        `No active parking session found for registration "${normalizedPlate}".`,
        404,
        'ACTIVE_SESSION_NOT_FOUND'
      );
    }

    const exitTime = new Date().toISOString();
    const durationMinutes = getDurationMinutes(session.entryTime, exitTime);
    const { billableHours, hourlyRate, totalFee } = computeAuthoritativeFee(
      session.vehicleType,
      durationMinutes
    );

    return {
      sessionId: session.sessionId,
      vehicleNumber: session.vehicleNumber,
      vehicleType: session.vehicleType,
      slotNumber: session.slotNumber,
      entryTime: session.entryTime,
      exitTime,
      durationMinutes,
      billableHours,
      hourlyRate,
      totalFee,
      currency: mockSettings.facility.currency,
    };
  },

  async confirmVehicleExit(payload: ConfirmExitRequest): Promise<ConfirmExitResponse> {
    await delay(350);
    const normalizedPlate = normalizeVehicleNumber(payload.vehicleNumber);
    const idx = activeSessions.findIndex(
      (s) =>
        s.sessionId === payload.sessionId &&
        s.vehicleNumber.toUpperCase() === normalizedPlate
    );

    if (idx === -1) {
      throw new ApiClientError(
        `Active session ${payload.sessionId} could not be found or was already settled.`,
        404,
        'SESSION_NOT_FOUND'
      );
    }

    const session = activeSessions[idx];
    const exitTime = new Date().toISOString();
    const durationMinutes = getDurationMinutes(session.entryTime, exitTime);
    const { billableHours, totalFee } = computeAuthoritativeFee(
      session.vehicleType,
      durationMinutes
    );

    // Free slot & remove active session
    activeSessions.splice(idx, 1);
    const slot = mockSlots.find((s) => s.slotNumber === session.slotNumber);
    if (slot) {
      slot.status = 'AVAILABLE';
      slot.currentVehicleNumber = null;
      slot.occupiedSince = null;
    }

    const completed: ParkingHistorySession = {
      sessionId: session.sessionId,
      vehicleNumber: session.vehicleNumber,
      vehicleType: session.vehicleType,
      slotNumber: session.slotNumber,
      entryTime: session.entryTime,
      exitTime,
      durationMinutes,
      billableHours,
      amountPaid: totalFee,
      status: 'COMPLETED',
    };
    mockHistory.unshift(completed);

    mockNotifications.unshift({
      id: `notif-${Date.now()}`,
      title: 'Session Completed',
      message: `${session.vehicleNumber} exited ${session.slotNumber}. Fee $${totalFee.toFixed(2)} collected.`,
      time: 'Just now',
      type: 'success',
      read: false,
    });

    return completed;
  },

  async getParkingHistory(
    params: HistoryQueryParams = {}
  ): Promise<PaginatedResponse<ParkingHistorySession>> {
    await delay(220);
    const {
      search = '',
      startDate = '',
      endDate = '',
      sortOrder = 'desc',
      page = 1,
      pageSize = 8,
    } = params;

    const query = search.trim().toUpperCase();
    let filtered = mockHistory.filter((item) => {
      if (query && !item.vehicleNumber.toUpperCase().includes(query) && !item.sessionId.toUpperCase().includes(query)) {
        return false;
      }
      const exitDate = item.exitTime.slice(0, 10);
      if (startDate && exitDate < startDate) return false;
      if (endDate && exitDate > endDate) return false;
      return true;
    });

    filtered = [...filtered].sort((a, b) => {
      const diff = new Date(a.exitTime).getTime() - new Date(b.exitTime).getTime();
      return sortOrder === 'asc' ? diff : -diff;
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return {
      items,
      totalItems,
      page: safePage,
      pageSize,
      totalPages,
    };
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    await delay(220);
    const totalSlots = mockSlots.length;
    const occupiedSlots = mockSlots.filter((s) => s.status === 'OCCUPIED').length;
    const availableSlots = totalSlots - occupiedSlots;
    const occupancyPercentage = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;

    const { todayEarnings } = computeTodayStats();

    const types: VehicleType[] = ['BIKE', 'CAR', 'SUV', 'TRUCK'];
    const availabilityByType: VehicleTypeAvailability[] = types.map((vt) => {
      const matching = mockSlots.filter((s) => s.vehicleType === vt);
      const occupied = matching.filter((s) => s.status === 'OCCUPIED').length;
      return {
        vehicleType: vt,
        total: matching.length,
        available: matching.length - occupied,
        occupied,
      };
    });

    const recentVehicles: ParkedVehicle[] = activeSessions
      .slice(0, 6)
      .map((s) => ({
        sessionId: s.sessionId,
        vehicleNumber: s.vehicleNumber,
        vehicleType: s.vehicleType,
        slotNumber: s.slotNumber,
        entryTime: s.entryTime,
        durationMinutes: getDurationMinutes(s.entryTime),
        status: 'PARKED',
      }));

    return {
      totalSlots,
      availableSlots,
      occupiedSlots,
      occupancyPercentage,
      todayEarnings,
      earningsChangePercent: 12.4,
      availabilityByType,
      recentVehicles,
    };
  },

  async getRevenueOverview(period: RevenuePeriod): Promise<RevenueOverviewResponse> {
    await delay(200);
    const { todayCompleted, todayEarnings } = computeTodayStats();
    const todayDate = daysAgoDateStr(0);

    const allDays: RevenuePoint[] = [
      ...historicalDailyRevenue.map((row) => {
        const d = daysAgoDateStr(row.daysAgo);
        const dateObj = new Date(d + 'T00:00:00');
        return {
          date: d,
          label: dateObj.toLocaleDateString('en-US', { weekday: period === 'WEEKLY' ? 'short' : undefined, month: period === 'MONTHLY' ? 'short' : undefined, day: period === 'MONTHLY' ? 'numeric' : undefined }),
          earnings: row.baseRevenue,
          sessions: row.baseSessions,
        };
      }),
      {
        date: todayDate,
        label: period === 'WEEKLY' ? 'Today' : new Date(todayDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        earnings: todayEarnings,
        sessions: todayCompleted.length,
      },
    ];

    const points = period === 'WEEKLY' ? allDays.slice(-7) : allDays;
    const totalEarnings = points.reduce((sum, p) => sum + p.earnings, 0);

    return {
      period,
      totalEarnings,
      points,
    };
  },

  async getEarningsReport(startDate?: string, endDate?: string): Promise<EarningsReportResponse> {
    await delay(240);
    const { todayCompleted, todayEarnings } = computeTodayStats();
    const todayDate = daysAgoDateStr(0);

    const allDaily: DailyEarningRow[] = [
      ...historicalDailyRevenue.map((row) => ({
        date: daysAgoDateStr(row.daysAgo),
        sessions: row.baseSessions,
        revenue: row.baseRevenue,
        avgDurationMinutes: row.avgDuration,
      })),
      {
        date: todayDate,
        sessions: todayCompleted.length,
        revenue: todayEarnings,
        avgDurationMinutes:
          todayCompleted.length > 0
            ? Math.round(
                todayCompleted.reduce((acc, s) => acc + s.durationMinutes, 0) /
                  todayCompleted.length
              )
            : 0,
      },
    ];

    const filteredDaily = allDaily
      .filter((row) => {
        if (startDate && row.date < startDate) return false;
        if (endDate && row.date > endDate) return false;
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    const weeklyEarnings = allDaily.slice(-7).reduce((sum, r) => sum + r.revenue, 0);
    const monthlyEarnings = allDaily.reduce((sum, r) => sum + r.revenue, 0) + 4850;
    const completedSessions = allDaily.reduce((sum, r) => sum + r.sessions, 0) + 218;
    const totalFilteredRevenue = filteredDaily.reduce((sum, r) => sum + r.revenue, 0);
    const totalFilteredSessions = filteredDaily.reduce((sum, r) => sum + r.sessions, 0);
    const averageSessionFee =
      totalFilteredSessions > 0 ? totalFilteredRevenue / totalFilteredSessions : 0;

    // Vehicle-type revenue breakdown computed from live mockHistory + baseline weighting
    const baselineByType: Record<VehicleType, { sessions: number; revenue: number }> = {
      BIKE: { sessions: 42, revenue: 310 },
      CAR: { sessions: 128, revenue: 2640 },
      SUV: { sessions: 64, revenue: 2180 },
      TRUCK: { sessions: 22, revenue: 1420 },
    };

    for (const h of mockHistory) {
      baselineByType[h.vehicleType].sessions += 1;
      baselineByType[h.vehicleType].revenue += h.amountPaid;
    }

    const totalTypeRevenue = Object.values(baselineByType).reduce((s, v) => s + v.revenue, 0);
    const revenueByVehicleType: VehicleTypeRevenue[] = (
      ['CAR', 'SUV', 'TRUCK', 'BIKE'] as VehicleType[]
    ).map((vt) => ({
      vehicleType: vt,
      sessions: baselineByType[vt].sessions,
      revenue: baselineByType[vt].revenue,
      sharePercent:
        totalTypeRevenue > 0
          ? Math.round((baselineByType[vt].revenue / totalTypeRevenue) * 100)
          : 0,
    }));

    const chartPoints: RevenuePoint[] = [...filteredDaily]
      .reverse()
      .map((row) => ({
        date: row.date,
        label: new Date(row.date + 'T00:00:00').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        earnings: row.revenue,
        sessions: row.sessions,
      }));

    return {
      todayEarnings,
      weeklyEarnings,
      monthlyEarnings,
      completedSessions,
      averageSessionFee,
      dailyBreakdown: filteredDaily,
      revenueByVehicleType,
      chartPoints,
    };
  },

  async getSettings(): Promise<SettingsConfigResponse> {
    await delay(180);
    return structuredClone(mockSettings);
  },

  async updateSettings(next: SettingsConfigResponse): Promise<SettingsConfigResponse> {
    await delay(300);
    mockSettings.facility = { ...next.facility };
    mockSettings.categories = next.categories.map((c) => ({ ...c }));
    mockSettings.rates = next.rates.map((r) => ({ ...r }));
    mockSettings.profile = { ...next.profile };
    return structuredClone(mockSettings);
  },

  async getNotifications(): Promise<NotificationItem[]> {
    return mockNotifications.map((n) => ({ ...n }));
  },

  async markAllNotificationsRead(): Promise<NotificationItem[]> {
    mockNotifications.forEach((n) => {
      n.read = true;
    });
    return mockNotifications.map((n) => ({ ...n }));
  },
};
