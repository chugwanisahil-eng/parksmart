package com.parksmart.service;

import com.parksmart.dto.Dtos.*;
import com.parksmart.model.*;
import java.time.Duration;
import java.time.Instant;

public final class Mapper {
    private Mapper() {}

    public static SlotDto slot(ParkingSlot s) {
        return new SlotDto(s.getId(), s.getSlotNumber(), s.getFloor(), s.getZone(), s.getVehicleType(),
                s.getStatus(), s.getCurrentVehicleNumber(), s.getOccupiedSince());
    }

    public static ParkedVehicle parked(ParkingSession s) {
        long mins = Math.max(0, Duration.between(s.getEntryTime(), Instant.now()).toMinutes());
        return new ParkedVehicle(s.getSessionId(), s.getVehicleNumber(), s.getVehicleType(), s.getSlot().getSlotNumber(),
                s.getEntryTime(), mins, s.getStatus());
    }

    public static ParkingHistorySession history(ParkingSession s) {
        return new ParkingHistorySession(s.getSessionId(), s.getVehicleNumber(), s.getVehicleType(), s.getSlot().getSlotNumber(),
                s.getEntryTime(), s.getExitTime(), s.getDurationMinutes(), s.getBillableHours(), s.getAmountPaid(), s.getStatus());
    }

    public static NotificationDto notification(Notification n) {
        return new NotificationDto(n.getId(), n.getTitle(), n.getMessage(), n.getType(), n.getCreatedAt(), n.isRead());
    }
}
