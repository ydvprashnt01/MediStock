package com.medistock.controller;

import com.medistock.dto.ApiResponse;
import com.medistock.dto.SaleRequest;
import com.medistock.dto.SaleResponseDTO;
import com.medistock.service.SaleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SaleResponseDTO>>> getSales(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String paymentMethod) {
        return ResponseEntity.ok(ApiResponse.success(saleService.getSales(startDate, endDate, paymentMethod)));
    }

    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<SaleResponseDTO>>> getRecentSales(@RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(ApiResponse.success(saleService.getRecentSales(limit)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SaleResponseDTO>> getSaleById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(saleService.getSaleById(id)));
    }

    @GetMapping("/invoice/{invoiceNumber}")
    public ResponseEntity<ApiResponse<SaleResponseDTO>> getSaleByInvoiceNumber(@PathVariable String invoiceNumber) {
        return ResponseEntity.ok(ApiResponse.success(saleService.getSaleByInvoiceNumber(invoiceNumber)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SaleResponseDTO>> createSale(@Valid @RequestBody SaleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(saleService.createSale(request), "Sale processed and invoice generated successfully"));
    }
}
