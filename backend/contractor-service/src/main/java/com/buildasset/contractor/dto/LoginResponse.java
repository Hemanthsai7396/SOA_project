package com.buildasset.contractor.dto;

public record LoginResponse(
        String token,
        String tokenType,
        Long contractorId,
        String email,
        String role) {

    public static final String TOKEN_TYPE_BEARER = "Bearer";
}
