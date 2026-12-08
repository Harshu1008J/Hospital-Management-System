package com.hms.repository;

import com.hms.entity.Invoice;
import com.hms.entity.enums.InvoiceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByAppointmentId(Long appointmentId);

    @Query("""
        SELECT inv FROM Invoice inv
        JOIN inv.patient p JOIN p.user pu
        WHERE (:patientId IS NULL OR p.id = :patientId)
          AND (:status IS NULL OR inv.status = :status)
          AND (:search IS NULL OR LOWER(inv.invoiceNumber) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(pu.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.patientCode) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Invoice> searchInvoices(@Param("patientId") Long patientId,
                                 @Param("status") InvoiceStatus status,
                                 @Param("search") String search,
                                 Pageable pageable);

    @Query("SELECT COALESCE(SUM(i.paidAmount), 0) FROM Invoice i WHERE i.status <> 'CANCELLED' AND i.status <> 'REFUNDED'")
    BigDecimal sumTotalRevenue();

    @Query("SELECT COALESCE(SUM(i.totalAmount - i.paidAmount), 0) FROM Invoice i WHERE i.status IN ('UNPAID', 'PARTIALLY_PAID')")
    BigDecimal sumOutstandingAmount();
}
