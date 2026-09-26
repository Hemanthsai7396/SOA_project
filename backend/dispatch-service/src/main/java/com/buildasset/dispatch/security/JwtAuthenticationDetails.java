package com.buildasset.dispatch.security;

/**
 * Claims carried into the SecurityContext after JWT validation.
 * contractorId comes from the JWT claim - never from the client body.
 */
public record JwtAuthenticationDetails(Long contractorId, String role) {
}