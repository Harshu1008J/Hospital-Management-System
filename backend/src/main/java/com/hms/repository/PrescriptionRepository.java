package com.hms.repository;

import com.hms.entity.Prescription;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {

    @Query("""
        SELECT pr FROM Prescription pr
        JOIN pr.patient p JOIN p.user pu
        JOIN pr.doctor d JOIN d.user du
        WHERE (:patientId IS NULL OR p.id = :patientId)
          AND (:doctorId IS NULL OR d.id = :doctorId)
          AND (:search IS NULL OR LOWER(pr.prescriptionCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(du.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(du.lastName) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Prescription> searchPrescriptions(@Param("patientId") Long patientId,
                                           @Param("doctorId") Long doctorId,
                                           @Param("search") String search,
                                           Pageable pageable);
}
