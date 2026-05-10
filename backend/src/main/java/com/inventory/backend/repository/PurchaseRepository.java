package com.inventory.backend.repository;

import com.inventory.backend.entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByProductId(Long productId);
    List<Purchase> findBySupplierId(Long supplierId);
    boolean existsByPoNo(String poNo);
}

