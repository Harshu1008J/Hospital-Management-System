package com.hms.repository;

import com.hms.entity.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByUserId(Long userId);
    boolean existsByLicenseNumberIgnoreCase(String licenseNumber);
    long countByDepartmentId(Long departmentId);

    @Query("""
        SELECT d FROM Doctor d
        JOIN d.user u
        JOIN d.department dept
        WHERE (:departmentId IS NULL OR dept.id = :departmentId)
          AND (:active IS NULL OR d.active = :active)
          AND (:search IS NULL OR LOWER(u.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(d.doctorCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(dept.name) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Doctor> searchDoctors(@Param("departmentId") Long departmentId,
                               @Param("active") Boolean active,
                               @Param("search") String search,
                               Pageable pageable);
}
