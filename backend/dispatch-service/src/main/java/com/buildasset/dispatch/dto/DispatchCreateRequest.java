package com.buildasset.dispatch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Body for POST /api/dispatch. equipmentId and contractorId are intentionally
 * absent: both are obtained from Rental Service, never trusted from the client.
 */
public record DispatchCreateRequest(
        @NotNull(message = "rentalId is required")
        Long rentalId,

        @NotBlank(message = "pickupLocation is required")
        String pickupLocation,

        @NotBlank(message = "deliveryLocation is required")
        String deliveryLocation,

        @NotNull(message = "dispatchDate is required")
        LocalDate dispatchDate,

        LocalDateTime estimatedArrival,

        String notes) {
}
