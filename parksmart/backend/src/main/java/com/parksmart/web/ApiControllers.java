package com.parksmart.web;

import com.parksmart.dto.Dtos.*;
import com.parksmart.model.RevenuePeriod;
import com.parksmart.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController @RequiredArgsConstructor
public class ApiControllers {
    private final ParkingService parking;
    private final DashboardService dashboard;
    private final ReportService reports;
    private final SettingsService settings;
    private final NotificationService notifications;

    @GetMapping("/slots")
    public List<SlotDto> slots() { return parking.listSlots(); }

    @PostMapping("/parking/entry")
    public VehicleEntryResponse entry(@Valid @RequestBody VehicleEntryRequest r) { return parking.enter(r); }

    @PostMapping("/parking/exit/calculate")
    public FeeCalculationResponse calculate(@Valid @RequestBody CalculateFeeRequest r) { return parking.calculate(r); }

    @PostMapping("/parking/exit/confirm")
    public ConfirmExitResponse confirm(@Valid @RequestBody ConfirmExitRequest r) { return parking.confirm(r); }

    @GetMapping("/parking/active")
    public List<ParkedVehicle> active() { return parking.active(); }

    @GetMapping("/parking/history")
    public PaginatedResponse<ParkingHistorySession> history(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "desc") String sortOrder,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "7") int pageSize) {
        return parking.history(search, startDate, endDate, sortOrder, page, pageSize);
    }

    @GetMapping("/dashboard/summary")
    public DashboardSummary summary() { return dashboard.summary(); }

    @GetMapping("/dashboard/revenue")
    public RevenueOverviewResponse revenue(@RequestParam(defaultValue = "WEEKLY") RevenuePeriod period) {
        return reports.revenue(period);
    }

    @GetMapping("/reports/earnings")
    public EarningsReportResponse earnings(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return reports.earnings(startDate, endDate);
    }

    @GetMapping("/settings")
    public SettingsConfigResponse getSettings() { return settings.get(); }

    @PutMapping("/settings")
    public SettingsConfigResponse putSettings(@Valid @RequestBody SettingsConfigResponse body) { return settings.update(body); }

    @GetMapping("/notifications")
    public List<NotificationDto> notifications() { return notifications.recent(); }

    @PatchMapping("/notifications/read-all")
    public List<NotificationDto> readAll() { return notifications.markAllRead(); }
}
