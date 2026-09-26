package com.buildasset.dispatch.dto;

import com.buildasset.dispatch.entity.DispatchStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record DispatchResponse(
        Long id,
        String dispatchNumber,
        Long rentalId,
        Long equipmentId,
        Long contractorId,
        String pickupLocation,
        String deliveryLocation,
        LocalDate dispatchDate,
        LocalDateTime estimatedArrival,
        DispatchStatus status,
        String notes,
        Instant createdAt,
        Instant updatedAt) {
}
