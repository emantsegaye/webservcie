package com.inventory.backend.service;

import com.inventory.backend.entity.Sale;
import com.inventory.backend.repository.CustomerRepository;
import com.inventory.backend.repository.ProductRepository;
import com.inventory.backend.repository.SaleRepository;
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
public class SaleService {

    private final SaleRepository saleRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;

    @Transactional(readOnly = true)
    public Page<Sale> findAll(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        return saleRepository.findAll(PageRequest.of(page, size, sort));
    }

    @Transactional(readOnly = true)
    public Sale findById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sale not found with id: " + id));
    }

    @Transactional
    public Sale create(Sale sale) {
        long next = saleRepository.count() + 1;
        String invoiceNo;
        do {
            invoiceNo = String.format("INV-%03d", next++);
        } while (saleRepository.existsByInvoiceNo(invoiceNo));
        sale.setInvoiceNo(invoiceNo);
        resolveRelations(sale);
        return saleRepository.save(sale);
    }

    @Transactional
    public Sale update(Long id, Sale updated) {
        Sale existing = findById(id);
        resolveRelations(updated);
        existing.setCustomer(updated.getCustomer());
        existing.setProduct(updated.getProduct());
        existing.setWarehouse(updated.getWarehouse());
        existing.setQty(updated.getQty());
        existing.setUnitPrice(updated.getUnitPrice());
        existing.setTotal(updated.getTotal());
        existing.setDate(updated.getDate());
        return saleRepository.save(existing);
    }

    public void delete(Long id) { saleRepository.deleteById(id); }

    private void resolveRelations(Sale sale) {
        if (sale.getCustomer() != null && sale.getCustomer().getId() != null) {
            sale.setCustomer(customerRepository.findById(sale.getCustomer().getId()).orElse(null));
        }
        if (sale.getProduct() != null && sale.getProduct().getId() != null) {
            sale.setProduct(productRepository.findById(sale.getProduct().getId()).orElse(null));
        }
        if (sale.getWarehouse() != null && sale.getWarehouse().getId() != null) {
            sale.setWarehouse(warehouseRepository.findById(sale.getWarehouse().getId()).orElse(null));
        }
    }
}
