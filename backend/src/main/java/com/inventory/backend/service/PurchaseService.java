package com.inventory.backend.service;

import com.inventory.backend.entity.Purchase;
import com.inventory.backend.repository.ProductRepository;
import com.inventory.backend.repository.PurchaseRepository;
import com.inventory.backend.repository.SupplierRepository;
import com.inventory.backend.repository.WarehouseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;

    @Transactional(readOnly = true)
    public Page<Purchase> findAll(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        return purchaseRepository.findAll(PageRequest.of(page, size, sort));
    }

    @Transactional(readOnly = true)
    public Purchase findById(Long id) {
        return purchaseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase not found with id: " + id));
    }

    @Transactional
    public Purchase create(Purchase purchase) {
        long next = purchaseRepository.count() + 1;
        String poNo;
        do {
            poNo = String.format("PO-%03d", next++);
        } while (purchaseRepository.existsByPoNo(poNo));
        purchase.setPoNo(poNo);
        resolveRelations(purchase);
        return purchaseRepository.save(purchase);
    }

    @Transactional
    public Purchase update(Long id, Purchase updated) {
        Purchase existing = findById(id);
        resolveRelations(updated);
        existing.setProduct(updated.getProduct());
        existing.setSupplier(updated.getSupplier());
        existing.setWarehouse(updated.getWarehouse());
        existing.setUnitPrice(updated.getUnitPrice());
        existing.setSalePrice(updated.getSalePrice());
        existing.setQty(updated.getQty());
        existing.setTotal(updated.getTotal());
        existing.setDate(updated.getDate());
        return purchaseRepository.save(existing);
    }

    public void delete(Long id) { purchaseRepository.deleteById(id); }

    private void resolveRelations(Purchase purchase) {
        if (purchase.getProduct() != null && purchase.getProduct().getId() != null) {
            purchase.setProduct(productRepository.findById(purchase.getProduct().getId()).orElse(null));
        }
        if (purchase.getSupplier() != null && purchase.getSupplier().getId() != null) {
            purchase.setSupplier(supplierRepository.findById(purchase.getSupplier().getId()).orElse(null));
        }
        if (purchase.getWarehouse() != null && purchase.getWarehouse().getId() != null) {
            purchase.setWarehouse(warehouseRepository.findById(purchase.getWarehouse().getId()).orElse(null));
        }
    }
}
