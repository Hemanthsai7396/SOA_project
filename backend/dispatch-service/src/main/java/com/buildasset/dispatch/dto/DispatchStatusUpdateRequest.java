package com.buildasset.dispatch.dto;

import com.buildasset.dispatch.entity.DispatchStatus;
import jakarta.validation.constraints.NotNull;

public record DispatchStatusUpdateRequest(
        @NotNull(message = "status is required")
        DispatchStatus status) {
}
