package com.buildasset.dispatch.controller;

import com.buildasset.dispatch.dto.DispatchCreateRequest;
import com.buildasset.dispatch.dto.DispatchResponse;
import com.buildasset.dispatch.dto.DispatchStatusUpdateRequest;
import com.buildasset.dispatch.service.DispatchService;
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
@RequestMapping("/api/dispatch")
public class DispatchController {

    private final DispatchService dispatchService;

    public DispatchController(DispatchService dispatchService) {
        this.dispatchService = dispatchService;
    }

    @PostMapping
    public ResponseEntity<DispatchResponse> createDispatch(
            @Valid @RequestBody DispatchCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(dispatchService.createDispatch(request));
    }

    @GetMapping
    public ResponseEntity<List<DispatchResponse>> getDispatches() {
        return ResponseEntity.ok(dispatchService.getDispatches());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DispatchResponse> getDispatchById(@PathVariable Long id) {
        return ResponseEntity.ok(dispatchService.getDispatchById(id));
    }

    @GetMapping("/rental/{rentalId}")
    public ResponseEntity<List<DispatchResponse>> getDispatchesByRental(
            @PathVariable Long rentalId) {
        return ResponseEntity.ok(dispatchService.getDispatchesByRental(rentalId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<DispatchResponse> updateDispatchStatus(
            @PathVariable Long id,
            @Valid @RequestBody DispatchStatusUpdateRequest request) {
        return ResponseEntity.ok(dispatchService.updateDispatchStatus(id, request));
    }
}