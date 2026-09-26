package com.buildasset.rental.client;

import java.math.BigDecimal;

/**
 * Minimal projection of the Equipment Service GET /api/equipment/{id}
 * response. Only the fields Rental Service needs.
 */
public record EquipmentView(
        Long id,
        String equipmentCode,
        String name,
        BigDecimal dailyRate,
        String status) {
}
