package com.buildasset.rental.controller;

import com.buildasset.rental.dto.RentalCreateRequest;
import com.buildasset.rental.dto.RentalResponse;
import com.buildasset.rental.dto.RentalUpdateStatusRequest;
import com.buildasset.rental.service.RentalService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @PostMapping
    public ResponseEntity<RentalResponse> createRental(
            @Valid @RequestBody RentalCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(rentalService.createRental(request));
    }

    @GetMapping
    public ResponseEntity<List<RentalResponse>> getRentals() {
        return ResponseEntity.ok(rentalService.getRentals());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RentalResponse> getRentalById(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.getRentalById(id));
    }

    @GetMapping("/contractor/{contractorId}")
    public ResponseEntity<List<RentalResponse>> getRentalsByContractor(
            @PathVariable Long contractorId) {
        return ResponseEntity.ok(rentalService.getRentalsByContractor(contractorId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<RentalResponse> updateRentalStatus(
            @PathVariable Long id,
            @Valid @RequestBody RentalUpdateStatusRequest request) {
        return ResponseEntity.ok(rentalService.updateRentalStatus(id, request));
    }
}
