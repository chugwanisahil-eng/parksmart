package com.parksmart.util;

import com.parksmart.model.ParkingRate;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;

/**
 * Single source of truth for pricing.
 * Rule: within grace period -> free; otherwise billable hours = ceil(minutes/60) (min 1),
 * fee = max(minimumFee, hourlyRate * billableHours).
 */
public final class FeeCalculator {
    private FeeCalculator() {}

    public record Fee(int minutes, int billableHours, BigDecimal hourlyRate, BigDecimal total) {}

    public static Fee compute(Instant entry, Instant exit, ParkingRate rate) {
        long minutes = Math.max(0, Duration.between(entry, exit).toMinutes());
        int hours = minutes <= rate.getGracePeriodMinutes() ? 0 : (int) Math.max(1, (minutes + 59) / 60);
        BigDecimal total = hours == 0
                ? BigDecimal.ZERO
                : rate.getHourlyRate().multiply(BigDecimal.valueOf(hours)).max(rate.getMinimumFee());
        return new Fee((int) minutes, hours, rate.getHourlyRate(), total.setScale(2, RoundingMode.HALF_UP));
    }
}
