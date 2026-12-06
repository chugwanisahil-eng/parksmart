package com.parksmart.repository;

import com.parksmart.model.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.*;

public interface SessionRepository extends JpaRepository<ParkingSession, Long>, JpaSpecificationExecutor<ParkingSession> {
    Optional<ParkingSession> findFirstByVehicleNumberAndStatus(String vehicleNumber, SessionStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from ParkingSession s where s.sessionId = :sid")
    Optional<ParkingSession> findForUpdate(@Param("sid") String sessionId);

    List<ParkingSession> findByStatusOrderByEntryTimeDesc(SessionStatus status);
    List<ParkingSession> findTop6ByStatusOrderByEntryTimeDesc(SessionStatus status);
    List<ParkingSession> findByStatusAndExitTimeGreaterThanEqualAndExitTimeLessThan(SessionStatus status, Instant from, Instant to);
}
