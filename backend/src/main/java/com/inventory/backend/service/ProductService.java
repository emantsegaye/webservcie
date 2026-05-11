package com.inventory.backend.service;

import com.inventory.backend.entity.Product;
import com.inventory.backend.repository.CategoryRepository;
import com.inventory.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public Page<Product> findAll(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        return productRepository.findAll(PageRequest.of(page, size, sort));
    }

    @Transactional(readOnly = true)
    public Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
    }

    @Transactional
    public Product create(Product product) {
        resolveCategory(product);
        return productRepository.save(product);
    }

    @Transactional
    public Product update(Long id, Product updated) {
        Product existing = findById(id);
        existing.setName(updated.getName());
        if (updated.getCategory() != null && updated.getCategory().getId() != null) {
            existing.setCategory(categoryRepository.findById(updated.getCategory().getId()).orElse(null));
        } else {
            existing.setCategory(null);
        }
        existing.setMinStock(updated.getMinStock() != null ? updated.getMinStock() : 0);
        return productRepository.save(existing);
    }

    public void delete(Long id) { productRepository.deleteById(id); }

    private void resolveCategory(Product product) {
        if (product.getCategory() != null && product.getCategory().getId() != null) {
            product.setCategory(categoryRepository.findById(product.getCategory().getId()).orElse(null));
        }
    }
}
