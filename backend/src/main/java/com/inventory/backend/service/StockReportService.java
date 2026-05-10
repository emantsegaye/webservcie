package com.inventory.backend.service;

import com.inventory.backend.entity.Purchase;
import com.inventory.backend.entity.Sale;
import com.inventory.backend.entity.Warehouse;
import com.inventory.backend.repository.PurchaseRepository;
import com.inventory.backend.repository.SaleRepository;
import com.inventory.backend.repository.WarehouseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class StockReportService {

    private final PurchaseRepository purchaseRepository;
    private final SaleRepository saleRepository;
    private final WarehouseRepository warehouseRepository;

    public record WarehouseStock(Long warehouseId, String warehouseName, int qty) {}

    public record StockRow(
            Long productId,
            String productName,
            String categoryName,
            List<WarehouseStock> warehouseStocks,
            int totalQty,
            int minStock
    ) {}

    @Transactional(readOnly = true)
    public List<StockRow> buildStockReport() {
        List<Warehouse> warehouses = warehouseRepository.findAll();

        // productId -> warehouseId -> qty
        Map<Long, Map<Long, Integer>> stockMap = new LinkedHashMap<>();
        // productId -> product info
        Map<Long, String[]> productInfo = new LinkedHashMap<>(); // [name, categoryName]
        Map<Long, Integer> productMinStock = new LinkedHashMap<>();

        // Add purchases
        for (Purchase p : purchaseRepository.findAll()) {
            if (p.getProduct() == null || p.getWarehouse() == null || p.getQty() == null) continue;
            long pid = p.getProduct().getId();
            long wid = p.getWarehouse().getId();
            stockMap.computeIfAbsent(pid, k -> new HashMap<>())
                    .merge(wid, p.getQty(), Integer::sum);
            productInfo.putIfAbsent(pid, new String[]{
                    p.getProduct().getName(),
                    p.getProduct().getCategory() != null ? p.getProduct().getCategory().getName() : ""
            });
            productMinStock.putIfAbsent(pid, p.getProduct().getMinStock() != null ? p.getProduct().getMinStock() : 0);
        }

        // Subtract sales
        for (Sale s : saleRepository.findAll()) {
            if (s.getProduct() == null || s.getWarehouse() == null || s.getQty() == null) continue;
            long pid = s.getProduct().getId();
            long wid = s.getWarehouse().getId();
            stockMap.computeIfAbsent(pid, k -> new HashMap<>())
                    .merge(wid, -s.getQty(), Integer::sum);
            productInfo.putIfAbsent(pid, new String[]{
                    s.getProduct().getName(),
                    s.getProduct().getCategory() != null ? s.getProduct().getCategory().getName() : ""
            });
            productMinStock.putIfAbsent(pid, s.getProduct().getMinStock() != null ? s.getProduct().getMinStock() : 0);
        }

        List<StockRow> rows = new ArrayList<>();
        for (Map.Entry<Long, Map<Long, Integer>> entry : stockMap.entrySet()) {
            Long pid = entry.getKey();
            Map<Long, Integer> whMap = entry.getValue();
            String[] info = productInfo.getOrDefault(pid, new String[]{"Unknown", ""});

            List<WarehouseStock> whStocks = new ArrayList<>();
            int total = 0;
            for (Warehouse wh : warehouses) {
                int qty = Math.max(0, whMap.getOrDefault(wh.getId(), 0));
                whStocks.add(new WarehouseStock(wh.getId(), wh.getName(), qty));
                total += qty;
            }

            rows.add(new StockRow(pid, info[0], info[1], whStocks, total, productMinStock.getOrDefault(pid, 0)));
        }

        return rows;
    }
}
