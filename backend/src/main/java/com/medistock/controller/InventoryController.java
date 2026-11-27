package com.medistock.controller;

import com.medistock.dto.ApiResponse;
import com.medistock.dto.BatchDTO;
import com.medistock.dto.StockAdjustmentRequest;
import com.medistock.entity.StockAdjustment;
import com.medistock.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping("/batches")
    public ResponseEntity<ApiResponse<List<BatchDTO>>> getBatches(
            @RequestParam(required = false) Long medicineId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getBatches(medicineId, status)));
    }

    @GetMapping("/fefo/{medicineId}")
    public ResponseEntity<ApiResponse<List<BatchDTO>>> getFefoBatches(@PathVariable Long medicineId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getFefoBatches(medicineId)));
    }

    @GetMapping("/expiring-soon")
    public ResponseEntity<ApiResponse<List<BatchDTO>>> getExpiringSoonBatches(@RequestParam(defaultValue = "60") int days) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getExpiringSoonBatches(days)));
    }

    @GetMapping("/expired")
    public ResponseEntity<ApiResponse<List<BatchDTO>>> getExpiredBatches() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getExpiredBatches()));
    }

    @PostMapping("/adjust")
    public ResponseEntity<ApiResponse<BatchDTO>> adjustStock(@Valid @RequestBody StockAdjustmentRequest request) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.adjustStock(request), "Stock adjusted successfully"));
    }

    @GetMapping("/adjustments")
    public ResponseEntity<ApiResponse<List<StockAdjustment>>> getAdjustmentHistory(@RequestParam(required = false) Long medicineId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getAdjustmentHistory(medicineId)));
    }
}
