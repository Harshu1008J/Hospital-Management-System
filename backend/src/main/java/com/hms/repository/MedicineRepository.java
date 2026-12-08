package com.hms.repository;

import com.hms.entity.Medicine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {
    boolean existsByCodeIgnoreCase(String code);

    @Query("""
        SELECT m FROM Medicine m
        WHERE (:active IS NULL OR m.active = :active)
          AND (:search IS NULL OR LOWER(m.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(m.genericName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(m.category) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(m.code) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Medicine> searchMedicines(@Param("active") Boolean active,
                                   @Param("search") String search,
                                   Pageable pageable);
}
