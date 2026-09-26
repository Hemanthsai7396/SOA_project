package com.buildasset.equipment.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Body for POST /api/equipment. Status is intentionally absent:
 * new equipment always starts as AVAILABLE.
 */
public record EquipmentCreateRequest(
        @NotBlank(message = "equipmentCode is required")
        String equipmentCode,

        @NotBlank(message = "name is required")
        String name,

        String description,

        @NotBlank(message = "category is required")
        String category,

        String brand,

        String model,

        @jakarta.validation.constraints.NotNull(message = "dailyRate is required")
        @jakarta.validation.constraints.Positive(message = "dailyRate must be greater than zero")
        java.math.BigDecimal dailyRate,

        @NotBlank(message = "location is required")
        String location) {
}
