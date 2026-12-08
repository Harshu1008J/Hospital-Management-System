package com.hms.repository;

import com.hms.entity.Department;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    boolean existsByCodeIgnoreCase(String code);
    boolean existsByNameIgnoreCase(String name);
    Optional<Department> findByCodeIgnoreCase(String code);

    @Query("""
        SELECT d FROM Department d
        WHERE (:active IS NULL OR d.active = :active)
          AND (:search IS NULL OR LOWER(d.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(d.code) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(d.description, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Department> searchDepartments(@Param("active") Boolean active,
                                       @Param("search") String search,
                                       Pageable pageable);
}
