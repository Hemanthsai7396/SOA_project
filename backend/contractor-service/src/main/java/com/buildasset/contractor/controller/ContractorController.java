package com.buildasset.contractor.controller;

import com.buildasset.contractor.dto.ContractorLoginRequest;
import com.buildasset.contractor.dto.ContractorRegistrationRequest;
import com.buildasset.contractor.dto.ContractorResponse;
import com.buildasset.contractor.dto.ContractorUpdateRequest;
import com.buildasset.contractor.dto.LoginResponse;
import com.buildasset.contractor.service.ContractorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contractors")
public class ContractorController {

    private final ContractorService contractorService;

    public ContractorController(ContractorService contractorService) {
        this.contractorService = contractorService;
    }

    @PostMapping("/register")
    public ResponseEntity<ContractorResponse> register(
            @Valid @RequestBody ContractorRegistrationRequest request) {
        ContractorResponse response = contractorService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody ContractorLoginRequest request) {
        return ResponseEntity.ok(contractorService.login(request));
    }

    @GetMapping
    public ResponseEntity<List<ContractorResponse>> getAllContractors() {
        return ResponseEntity.ok(contractorService.getAllContractors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContractorResponse> getContractorById(@PathVariable Long id) {
        return ResponseEntity.ok(contractorService.getContractorById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContractorResponse> updateContractor(
            @PathVariable Long id,
            @Valid @RequestBody ContractorUpdateRequest request) {
        return ResponseEntity.ok(contractorService.updateContractor(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteContractor(@PathVariable Long id) {
        contractorService.deleteContractor(id);
        return ResponseEntity.ok(Map.of("message", "Contractor deleted successfully"));
    }
}
