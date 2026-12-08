package com.hms.repository;

import com.hms.entity.Appointment;
import com.hms.entity.enums.AppointmentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT a FROM Appointment a
        WHERE a.doctor.id = :doctorId
          AND a.appointmentDate = :date
          AND a.status IN ('PENDING', 'CONFIRMED')
          AND (:excludeAppointmentId IS NULL OR a.id <> :excludeAppointmentId)
          AND a.startTime < :endTime
          AND a.endTime > :startTime
        """)
    List<Appointment> findConflictingAppointmentsForUpdate(@Param("doctorId") Long doctorId,
                                                            @Param("date") LocalDate date,
                                                            @Param("startTime") LocalTime startTime,
                                                            @Param("endTime") LocalTime endTime,
                                                            @Param("excludeAppointmentId") Long excludeAppointmentId);

    @Query("""
        SELECT a FROM Appointment a
        WHERE a.doctor.id = :doctorId
          AND a.appointmentDate = :date
          AND a.status IN ('PENDING', 'CONFIRMED')
        ORDER BY a.startTime ASC
        """)
    List<Appointment> findActiveByDoctorAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    @Query("""
        SELECT COALESCE(MAX(a.queueNumber), 0) FROM Appointment a
        WHERE a.doctor.id = :doctorId
          AND a.appointmentDate = :date
        """)
    Integer findMaxQueueNumberForDoctorAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    @Query("""
        SELECT a FROM Appointment a
        JOIN a.patient p JOIN p.user pu
        JOIN a.doctor d JOIN d.user du
        JOIN a.department dept
        WHERE (:patientId IS NULL OR p.id = :patientId)
          AND (:doctorId IS NULL OR d.id = :doctorId)
          AND (:departmentId IS NULL OR dept.id = :departmentId)
          AND (:status IS NULL OR a.status = :status)
          AND (:fromDate IS NULL OR a.appointmentDate >= :fromDate)
          AND (:toDate IS NULL OR a.appointmentDate <= :toDate)
          AND (:search IS NULL OR LOWER(a.appointmentCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(du.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(du.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(a.reason) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Appointment> searchAppointments(@Param("patientId") Long patientId,
                                         @Param("doctorId") Long doctorId,
                                         @Param("departmentId") Long departmentId,
                                         @Param("status") AppointmentStatus status,
                                         @Param("fromDate") LocalDate fromDate,
                                         @Param("toDate") LocalDate toDate,
                                         @Param("search") String search,
                                         Pageable pageable);

    boolean existsByPatientIdAndDoctorId(Long patientId, Long doctorId);

    long countByStatus(AppointmentStatus status);

    long countByAppointmentDate(LocalDate date);

    @Query("""
        SELECT a.appointmentDate, COUNT(a) FROM Appointment a
        WHERE a.appointmentDate >= :startDate AND a.appointmentDate <= :endDate
        GROUP BY a.appointmentDate
        ORDER BY a.appointmentDate ASC
        """)
    List<Object[]> countAppointmentsByDateRange(@Param("startDate") LocalDate startDate,
                                                @Param("endDate") LocalDate endDate);

    @Query("""
        SELECT dept.name, COUNT(a) FROM Appointment a
        JOIN a.department dept
        GROUP BY dept.id, dept.name
        ORDER BY COUNT(a) DESC
        """)
    List<Object[]> countAppointmentsByDepartment();
}
