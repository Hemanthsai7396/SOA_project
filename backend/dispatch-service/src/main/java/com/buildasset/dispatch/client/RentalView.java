package com.buildasset.dispatch.client;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/**
 * Minimal projection of the Rental Service GET /api/rentals/{id} response.
 * Only the fields Dispatch Service needs.
 */
public record RentalView(
        Long id,
        String rentalNumber,
        Long contractorId,
        Long equipmentId,
        LocalDate startDate,
        LocalDate endDate,
        Integer durationDays,
        BigDecimal dailyRate,
        BigDecimal totalAmount,
        String status,
        Instant createdAt,
        Instant updatedAt) {
}