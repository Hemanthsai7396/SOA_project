package com.buildasset.equipment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

/**
 * Body for PUT /api/equipment/{id}. Status changes go through
 * PATCH /api/equipment/{id}/status only.
 */
public record EquipmentUpdateRequest(
        @NotBlank(message = "equipmentCode is required")
        String equipmentCode,

        @NotBlank(message = "name is required")
        String name,

        String description,

        @NotBlank(message = "category is required")
        String category,

        String brand,

        String model,

        @NotNull(message = "dailyRate is required")
        @Positive(message = "dailyRate must be greater than zero")
        BigDecimal dailyRate,

        @NotBlank(message = "location is required")
        String location) {
}
