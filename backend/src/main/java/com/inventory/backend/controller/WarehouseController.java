package com.inventory.backend.controller;

import com.inventory.backend.entity.Warehouse;
import com.inventory.backend.service.WarehouseService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/warehouses")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class WarehouseController {

    private final WarehouseService warehouseService;

    @GetMapping
    public Page<Warehouse> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        return warehouseService.findAll(page, size, sortBy, sortDir);
    }

    @GetMapping("/{id}")
    public Warehouse getById(@PathVariable Long id) { return warehouseService.findById(id); }

    @PostMapping
    public Warehouse create(@RequestBody Warehouse warehouse) { return warehouseService.create(warehouse); }

    @PutMapping("/{id}")
    public Warehouse update(@PathVariable Long id, @RequestBody Warehouse warehouse) {
        return warehouseService.update(id, warehouse);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        warehouseService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
