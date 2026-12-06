package com.parksmart.service;

import com.parksmart.dto.Dtos.*;
import com.parksmart.model.*;
import com.parksmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service @RequiredArgsConstructor
public class DashboardService {
    private final SlotRepository slots;
    private final SessionRepository sessions;
    private final ReportService reports;

    @Transactional(readOnly = true)
    public DashboardSummary summary() {
        long total = slots.count();
        long occupied = slots.countByStatus(SlotStatus.OCCUPIED);
        long available = total - occupied;
        int pct = total == 0 ? 0 : (int) Math.round(occupied * 100.0 / total);

        LocalDate today = ReportService.today();
        BigDecimal todayE = ReportService.sum(reports.completed(today, today));
        BigDecimal yesterdayE = ReportService.sum(reports.completed(today.minusDays(1), today.minusDays(1)));
        double change = yesterdayE.signum() == 0 ? 0
                : todayE.subtract(yesterdayE).multiply(BigDecimal.valueOf(100))
                        .divide(yesterdayE, 1, RoundingMode.HALF_UP).doubleValue();

        List<TypeAvailability> byType = new ArrayList<>();
        for (VehicleType t : VehicleType.values()) {
            long tt = slots.countByVehicleType(t);
            long oc = slots.countByVehicleTypeAndStatus(t, SlotStatus.OCCUPIED);
            byType.add(new TypeAvailability(t, tt, tt - oc, oc));
        }
        List<ParkedVehicle> recent = sessions.findTop6ByStatusOrderByEntryTimeDesc(SessionStatus.PARKED)
                .stream().map(Mapper::parked).toList();

        return new DashboardSummary(total, available, occupied, pct, todayE, change, byType, recent);
    }
}
