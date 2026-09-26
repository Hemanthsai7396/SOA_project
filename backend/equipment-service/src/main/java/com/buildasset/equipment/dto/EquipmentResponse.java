package com.buildasset.equipment.dto;

import com.buildasset.equipment.entity.EquipmentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record EquipmentResponse(
        Long id,
        String equipmentCode,
        String name,
        String description,
        String category,
        String brand,
        String model,
        BigDecimal dailyRate,
        EquipmentStatus status,
        String location,
        Instant createdAt,
        Instant updatedAt) {
}
