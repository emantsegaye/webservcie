package com.inventory.backend.repository;

import com.inventory.backend.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SaleRepository extends JpaRepository<Sale, Long> {
    List<Sale> findByCustomerId(Long customerId);
    List<Sale> findByProductId(Long productId);
    boolean existsByInvoiceNo(String invoiceNo);
}
