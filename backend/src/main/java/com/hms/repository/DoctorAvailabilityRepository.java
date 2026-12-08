package com.hms.repository;

import com.hms.entity.DoctorAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability, Long> {

    List<DoctorAvailability> findByDoctorIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(Long doctorId);

    @Query("""
        SELECT da FROM DoctorAvailability da
        WHERE da.doctor.id = :doctorId
          AND da.active = true
          AND da.isLeave = false
          AND ((da.specificDate = :date) OR (da.specificDate IS NULL AND da.dayOfWeek = :dayOfWeek))
        ORDER BY da.startTime ASC
        """)
    List<DoctorAvailability> findWorkingWindows(@Param("doctorId") Long doctorId,
                                                @Param("date") LocalDate date,
                                                @Param("dayOfWeek") DayOfWeek dayOfWeek);

    @Query("""
        SELECT da FROM DoctorAvailability da
        WHERE da.doctor.id = :doctorId
          AND da.active = true
          AND da.isLeave = true
          AND da.specificDate = :date
        """)
    List<DoctorAvailability> findLeavesOnDate(@Param("doctorId") Long doctorId,
                                              @Param("date") LocalDate date);
}
