package com.inventory.backend.controller;

import com.inventory.backend.entity.Sale;
import com.inventory.backend.service.SaleService;
import com.inventory.backend.service.StockReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class SaleController {

    private final SaleService saleService;
    private final StockReportService stockReportService;

    @GetMapping("/stock/{productId}")
    public Map<Long, Integer> getStockByProduct(@PathVariable Long productId) {
        return stockReportService.buildStockReport().stream()
                .filter(row -> row.productId().equals(productId))
                .findFirst()
                .map(row -> row.warehouseStocks().stream()
                        .filter(ws -> ws.qty() > 0)
                        .collect(Collectors.toMap(
                                StockReportService.WarehouseStock::warehouseId,
                                StockReportService.WarehouseStock::qty
                        ))
                )
                .orElse(Map.of());
    }

    @GetMapping
    public Page<Sale> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        return saleService.findAll(page, size, sortBy, sortDir);
    }

    @GetMapping("/{id}")
    public Sale getById(@PathVariable Long id) { return saleService.findById(id); }

    @PostMapping
    public Sale create(@RequestBody Sale sale) { return saleService.create(sale); }

    @PutMapping("/{id}")
    public Sale update(@PathVariable Long id, @RequestBody Sale sale) {
        return saleService.update(id, sale);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        saleService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
