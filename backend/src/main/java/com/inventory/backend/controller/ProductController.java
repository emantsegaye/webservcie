package com.inventory.backend.controller;

import com.inventory.backend.entity.Product;
import com.inventory.backend.service.ProductService;
import com.inventory.backend.service.StockReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

    private final ProductService productService;
    private final StockReportService stockReportService;

    @GetMapping
    public Page<Product> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        return productService.findAll(page, size, sortBy, sortDir);
    }

    @GetMapping("/{id}")
    public Product getById(@PathVariable Long id) { return productService.findById(id); }

    @PostMapping
    public Product create(@RequestBody Product product) { return productService.create(product); }

    @PutMapping("/{id}")
    public Product update(@PathVariable Long id, @RequestBody Product product) {
        return productService.update(id, product);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stock-report")
    public List<StockReportService.StockRow> getStockReport() {
        return stockReportService.buildStockReport();
    }
}
