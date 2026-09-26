package com.buildasset.rental.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/**
 * Body for POST /api/rentals. durationDays, dailyRate, totalAmount,
 * rentalNumber and status are generated/calculated by Rental Service.
 * contractorId must match the authenticated contractor (unless ADMIN).
 */
public record RentalCreateRequest(
        @NotNull(message = "contractorId is required")
        Long contractorId,

        @NotNull(message = "equipmentId is required")
        Long equipmentId,

        @NotNull(message = "startDate is required")
        LocalDate startDate,

        @NotNull(message = "endDate is required")
        LocalDate endDate) {
}
