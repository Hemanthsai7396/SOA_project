package com.buildasset.contractor.dto;

import com.buildasset.contractor.entity.Role;

import java.time.Instant;

/** API response for a contractor. Never contains the password. */
public record ContractorResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String companyName,
        String address,
        Role role,
        Instant createdAt) {
}
