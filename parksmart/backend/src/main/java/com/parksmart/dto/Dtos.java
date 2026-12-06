package com.parksmart.dto;

import com.parksmart.model.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/** All request/response shapes; field names match BACKEND_HANDOFF.md exactly. */
public final class Dtos {
    private Dtos() {}

    public record ApiError(int status, String code, String message, Instant timestamp) {}
    public record PaginatedResponse<T>(List<T> items, long totalItems, int page, int pageSize, int totalPages) {}

    // ----- parking -----
    public record SlotDto(Long id, String slotNumber, String floor, String zone, VehicleType vehicleType,
                          SlotStatus status, String currentVehicleNumber, Instant occupiedSince) {}
    public record ParkedVehicle(String sessionId, String vehicleNumber, VehicleType vehicleType, String slotNumber,
                                Instant entryTime, long durationMinutes, SessionStatus status) {}
    public record ParkingHistorySession(String sessionId, String vehicleNumber, VehicleType vehicleType, String slotNumber,
                                        Instant entryTime, Instant exitTime, Integer durationMinutes, Integer billableHours,
                                        BigDecimal amountPaid, SessionStatus status) {}
    public record VehicleEntryRequest(@NotBlank String vehicleNumber, @NotNull VehicleType vehicleType) {}
    public record VehicleEntryResponse(String sessionId, String vehicleNumber, VehicleType vehicleType, String slotNumber,
                                       Instant entryTime, SessionStatus status) {}
    public record CalculateFeeRequest(@NotBlank String vehicleNumber) {}
    public record FeeCalculationResponse(String sessionId, String vehicleNumber, VehicleType vehicleType, String slotNumber,
                                         Instant entryTime, Instant exitTime, int durationMinutes, int billableHours,
                                         BigDecimal hourlyRate, BigDecimal totalFee, String currency) {}
    public record ConfirmExitRequest(@NotBlank String sessionId, @NotBlank String vehicleNumber) {}
    public record ConfirmExitResponse(String sessionId, String vehicleNumber, VehicleType vehicleType, String slotNumber,
                                      Instant entryTime, Instant exitTime, int durationMinutes, int billableHours,
                                      BigDecimal amountPaid, SessionStatus status) {}

    // ----- dashboard -----
    public record TypeAvailability(VehicleType vehicleType, long total, long available, long occupied) {}
    public record DashboardSummary(long totalSlots, long availableSlots, long occupiedSlots, int occupancyPercentage,
                                   BigDecimal todayEarnings, double earningsChangePercent,
                                   List<TypeAvailability> availabilityByType, List<ParkedVehicle> recentVehicles) {}
    public record RevenuePoint(String label, LocalDate date, BigDecimal earnings, int sessions) {}
    public record RevenueOverviewResponse(RevenuePeriod period, BigDecimal totalEarnings, List<RevenuePoint> points) {}

    // ----- earnings report -----
    public record DailyBreakdown(LocalDate date, int sessions, BigDecimal revenue, int avgDurationMinutes) {}
    public record TypeRevenue(VehicleType vehicleType, int sessions, BigDecimal revenue, int sharePercent) {}
    public record EarningsReportResponse(BigDecimal todayEarnings, BigDecimal weeklyEarnings, BigDecimal monthlyEarnings,
                                         int completedSessions, BigDecimal averageSessionFee,
                                         List<DailyBreakdown> dailyBreakdown, List<TypeRevenue> revenueByVehicleType,
                                         List<RevenuePoint> chartPoints) {}

    // ----- settings -----
    public record FacilityDto(@NotBlank String facilityName, String address, @NotBlank String currency,
                              @Min(1) int totalFloors, String openingHours) {}
    public record CategoryDto(@NotNull VehicleType vehicleType, @NotBlank String label, @NotBlank String slotPrefix,
                              boolean enabled, @Min(0) int totalCapacity) {}
    public record RateDto(@NotNull VehicleType vehicleType, @NotNull @DecimalMin("0") BigDecimal hourlyRate,
                          @NotNull @DecimalMin("0") BigDecimal minimumFee, @Min(0) int gracePeriodMinutes) {}
    public record ProfileDto(@NotBlank String name, String email, String role, String phone, String shift) {}
    public record SettingsConfigResponse(@Valid @NotNull FacilityDto facility, @Valid @NotNull List<@Valid CategoryDto> categories,
                                         @Valid @NotNull List<@Valid RateDto> rates, @Valid @NotNull ProfileDto profile) {}

    // ----- notifications -----
    public record NotificationDto(Long id, String title, String message, String type, Instant createdAt, boolean read) {}
}
