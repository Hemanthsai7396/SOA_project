package com.buildasset.equipment.dto;

import com.buildasset.equipment.entity.EquipmentStatus;
import jakarta.validation.constraints.NotNull;

public record EquipmentStatusUpdateRequest(
        @NotNull(message = "status is required")
        EquipmentStatus status) {
}
