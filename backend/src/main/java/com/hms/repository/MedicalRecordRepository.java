package com.hms.repository;

import com.hms.entity.MedicalRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    Optional<MedicalRecord> findByAppointmentId(Long appointmentId);

    @Query("""
        SELECT mr FROM MedicalRecord mr
        JOIN mr.patient p JOIN p.user pu
        JOIN mr.doctor d JOIN d.user du
        WHERE (:patientId IS NULL OR p.id = :patientId)
          AND (:doctorId IS NULL OR d.id = :doctorId)
          AND (:search IS NULL OR LOWER(mr.recordCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(mr.diagnosis) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(mr.chiefComplaint) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.lastName) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<MedicalRecord> searchMedicalRecords(@Param("patientId") Long patientId,
                                             @Param("doctorId") Long doctorId,
                                             @Param("search") String search,
                                             Pageable pageable);
}
