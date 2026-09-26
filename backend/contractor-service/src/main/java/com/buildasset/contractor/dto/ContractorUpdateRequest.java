package com.buildasset.contractor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Body for PUT /api/contractors/{id}. Password is optional: omit it to keep
 * the current password.
 */
public record ContractorUpdateRequest(
        @NotBlank(message = "firstName is required")
        String firstName,

        @NotBlank(message = "lastName is required")
        String lastName,

        @NotBlank(message = "email is required")
        @Email(message = "email must be valid")
        String email,

        @Pattern(regexp = "^$|^[0-9+\\-\\s()]{7,20}$", message = "phone must be a valid phone number")
        String phone,

        @NotBlank(message = "companyName is required")
        String companyName,

        String address,

        @Size(min = 8, max = 72, message = "password must be between 8 and 72 characters")
        String password) {
}
