package com.inventory.backend.service;

import com.inventory.backend.entity.Warehouse;
import com.inventory.backend.repository.WarehouseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;

    public List<Warehouse> findAll() { return warehouseRepository.findAll(); }

    public Warehouse findById(Long id) {
        return warehouseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Warehouse not found with id: " + id));
    }

    public Warehouse create(Warehouse warehouse) { return warehouseRepository.save(warehouse); }

    public Warehouse update(Long id, Warehouse updated) {
        Warehouse existing = findById(id);
        existing.setName(updated.getName());
        existing.setLocation(updated.getLocation());
        return warehouseRepository.save(existing);
    }

    public void delete(Long id) { warehouseRepository.deleteById(id); }
}
