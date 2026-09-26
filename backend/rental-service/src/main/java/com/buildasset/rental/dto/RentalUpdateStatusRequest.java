package com.buildasset.rental.dto;

import com.buildasset.rental.entity.RentalStatus;
import jakarta.validation.constraints.NotNull;

public record RentalUpdateStatusRequest(
        @NotNull(message = "status is required")
        RentalStatus status) {
}
