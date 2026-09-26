package com.buildasset.rental.dto;

import com.buildasset.rental.entity.RentalStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record RentalResponse(
        Long id,
        String rentalNumber,
        Long contractorId,
        Long equipmentId,
        LocalDate startDate,
        LocalDate endDate,
        Integer durationDays,
        BigDecimal dailyRate,
        BigDecimal totalAmount,
        RentalStatus status,
        Instant createdAt,
        Instant updatedAt) {
}
