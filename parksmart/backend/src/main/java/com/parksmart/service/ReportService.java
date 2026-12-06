package com.parksmart.service;

import com.parksmart.dto.Dtos.*;
import com.parksmart.model.*;
import com.parksmart.repository.SessionRepository;
import com.parksmart.web.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/** Revenue aggregation shared by the dashboard and the earnings report. All day buckets are UTC. */
@Service @RequiredArgsConstructor
public class ReportService {
    private static final DateTimeFormatter MON_DAY = DateTimeFormatter.ofPattern("MMM dd", Locale.ENGLISH);
    private static final DateTimeFormatter WEEKDAY = DateTimeFormatter.ofPattern("EEE", Locale.ENGLISH);

    private final SessionRepository sessions;

    public static LocalDate today() { return LocalDate.now(ZoneOffset.UTC); }

    @Transactional(readOnly = true)
    public List<ParkingSession> completed(LocalDate from, LocalDate toInclusive) {
        return sessions.findByStatusAndExitTimeGreaterThanEqualAndExitTimeLessThan(SessionStatus.COMPLETED,
                from.atStartOfDay(ZoneOffset.UTC).toInstant(),
                toInclusive.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant());
    }

    public static BigDecimal sum(Collection<ParkingSession> list) {
        return list.stream().map(ParkingSession::getAmountPaid).reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
    }

    public List<DailyBreakdown> daily(List<ParkingSession> list, LocalDate from, LocalDate to) {
        Map<LocalDate, List<ParkingSession>> byDay = list.stream()
                .collect(Collectors.groupingBy(s -> s.getExitTime().atZone(ZoneOffset.UTC).toLocalDate()));
        List<DailyBreakdown> out = new ArrayList<>();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            List<ParkingSession> day = byDay.getOrDefault(d, List.of());
            int avg = (int) Math.round(day.stream().mapToInt(ParkingSession::getDurationMinutes).average().orElse(0));
            out.add(new DailyBreakdown(d, day.size(), sum(day), avg));
        }
        return out;
    }

    @Transactional(readOnly = true)
    public RevenueOverviewResponse revenue(RevenuePeriod period) {
        int days = period == RevenuePeriod.MONTHLY ? 30 : 7;
        LocalDate to = today(), from = to.minusDays(days - 1L);
        DateTimeFormatter fmt = period == RevenuePeriod.MONTHLY ? MON_DAY : WEEKDAY;
        List<DailyBreakdown> d = daily(completed(from, to), from, to);
        List<RevenuePoint> pts = d.stream()
                .map(x -> new RevenuePoint(x.date().format(fmt), x.date(), x.revenue(), x.sessions())).toList();
        BigDecimal total = d.stream().map(DailyBreakdown::revenue).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new RevenueOverviewResponse(period, total, pts);
    }

    @Transactional(readOnly = true)
    public EarningsReportResponse earnings(LocalDate from, LocalDate to) {
        LocalDate today = today();
        LocalDate end = to != null ? to : today;
        LocalDate start = from != null ? from : end.minusDays(29);
        if (start.isAfter(end))
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_RANGE", "startDate must not be after endDate.");
        if (start.plusDays(366).isBefore(end))
            throw new ApiException(HttpStatus.BAD_REQUEST, "RANGE_TOO_LARGE", "Date range cannot exceed 366 days.");

        List<ParkingSession> range = completed(start, end);
        List<DailyBreakdown> daily = daily(range, start, end);
        BigDecimal total = sum(range);
        BigDecimal avg = range.isEmpty() ? BigDecimal.ZERO.setScale(2)
                : total.divide(BigDecimal.valueOf(range.size()), 2, RoundingMode.HALF_UP);

        List<TypeRevenue> byType = new ArrayList<>();
        for (VehicleType t : VehicleType.values()) {
            List<ParkingSession> ofType = range.stream().filter(s -> s.getVehicleType() == t).toList();
            BigDecimal rev = sum(ofType);
            int share = total.signum() == 0 ? 0 : rev.multiply(BigDecimal.valueOf(100)).divide(total, 0, RoundingMode.HALF_UP).intValue();
            byType.add(new TypeRevenue(t, ofType.size(), rev, share));
        }

        List<RevenuePoint> chart = daily.stream()
                .map(x -> new RevenuePoint(x.date().format(MON_DAY), x.date(), x.revenue(), x.sessions())).toList();

        return new EarningsReportResponse(
                sum(completed(today, today)), sum(completed(today.minusDays(6), today)), sum(completed(today.minusDays(29), today)),
                range.size(), avg, daily, byType, chart);
    }
}
