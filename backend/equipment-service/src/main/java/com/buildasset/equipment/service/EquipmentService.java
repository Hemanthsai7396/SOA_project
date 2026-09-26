package com.buildasset.equipment.service;

import com.buildasset.equipment.dto.EquipmentCreateRequest;
import com.buildasset.equipment.dto.EquipmentResponse;
import com.buildasset.equipment.dto.EquipmentStatusUpdateRequest;
import com.buildasset.equipment.dto.EquipmentUpdateRequest;
import com.buildasset.equipment.entity.Equipment;
import com.buildasset.equipment.entity.EquipmentStatus;
import com.buildasset.equipment.exception.DuplicateEquipmentCodeException;
import com.buildasset.equipment.exception.EquipmentNotFoundException;
import com.buildasset.equipment.exception.InvalidEquipmentStatusException;
import com.buildasset.equipment.repository.EquipmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class EquipmentService {

    /** Allowed status transitions for the first-review workflow. */
    private static final Map<EquipmentStatus, Set<EquipmentStatus>> ALLOWED_TRANSITIONS =
            new EnumMap<>(EquipmentStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(EquipmentStatus.AVAILABLE,
                EnumSet.of(EquipmentStatus.RENTED, EquipmentStatus.MAINTENANCE, EquipmentStatus.UNAVAILABLE));
        ALLOWED_TRANSITIONS.put(EquipmentStatus.RENTED,
                EnumSet.of(EquipmentStatus.AVAILABLE, EquipmentStatus.DISPATCHED));
        ALLOWED_TRANSITIONS.put(EquipmentStatus.DISPATCHED,
                EnumSet.of(EquipmentStatus.RENTED, EquipmentStatus.AVAILABLE));
        ALLOWED_TRANSITIONS.put(EquipmentStatus.MAINTENANCE,
                EnumSet.of(EquipmentStatus.AVAILABLE, EquipmentStatus.UNAVAILABLE));
        ALLOWED_TRANSITIONS.put(EquipmentStatus.UNAVAILABLE,
                EnumSet.of(EquipmentStatus.AVAILABLE));
    }

    private final EquipmentRepository equipmentRepository;

    public EquipmentService(EquipmentRepository equipmentRepository) {
        this.equipmentRepository = equipmentRepository;
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentCreateRequest request) {
        String code = request.equipmentCode().trim();
        if (equipmentRepository.existsByEquipmentCode(code)) {
            throw new DuplicateEquipmentCodeException("Equipment code already exists: " + code);
        }

        Equipment equipment = new Equipment();
        equipment.setEquipmentCode(code);
        equipment.setName(request.name().trim());
        equipment.setDescription(request.description());
        equipment.setCategory(request.category().trim());
        equipment.setBrand(request.brand());
        equipment.setModel(request.model());
        equipment.setDailyRate(request.dailyRate());
        equipment.setLocation(request.location().trim());
        equipment.setStatus(EquipmentStatus.AVAILABLE);

        return toResponse(equipmentRepository.save(equipment));
    }

    public List<EquipmentResponse> getAllEquipment() {
        return equipmentRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public EquipmentResponse getEquipmentById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public EquipmentResponse updateEquipment(Long id, EquipmentUpdateRequest request) {
        Equipment equipment = findOrThrow(id);

        String code = request.equipmentCode().trim();
        if (!equipment.getEquipmentCode().equals(code)
                && equipmentRepository.existsByEquipmentCode(code)) {
            throw new DuplicateEquipmentCodeException("Equipment code already exists: " + code);
        }

        equipment.setEquipmentCode(code);
        equipment.setName(request.name().trim());
        equipment.setDescription(request.description());
        equipment.setCategory(request.category().trim());
        equipment.setBrand(request.brand());
        equipment.setModel(request.model());
        equipment.setDailyRate(request.dailyRate());
        equipment.setLocation(request.location().trim());

        return toResponse(equipmentRepository.save(equipment));
    }

    @Transactional
    public void deleteEquipment(Long id) {
        Equipment equipment = findOrThrow(id);
        equipmentRepository.delete(equipment);
    }

    public List<EquipmentResponse> getAvailableEquipment() {
        return equipmentRepository.findByStatus(EquipmentStatus.AVAILABLE).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<EquipmentResponse> getEquipmentByCategory(String category) {
        return equipmentRepository.findByCategoryIgnoreCase(category).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public EquipmentResponse updateEquipmentStatus(Long id, EquipmentStatusUpdateRequest request) {
        Equipment equipment = findOrThrow(id);
        EquipmentStatus target = request.status();

        Set<EquipmentStatus> allowed = ALLOWED_TRANSITIONS.get(equipment.getStatus());
        if (allowed == null || !allowed.contains(target)) {
            throw new InvalidEquipmentStatusException(
                    "Invalid status transition from " + equipment.getStatus() + " to " + target);
        }

        equipment.setStatus(target);
        return toResponse(equipmentRepository.save(equipment));
    }

    private Equipment findOrThrow(Long id) {
        return equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment not found with id " + id));
    }

    private EquipmentResponse toResponse(Equipment equipment) {
        return new EquipmentResponse(
                equipment.getId(),
                equipment.getEquipmentCode(),
                equipment.getName(),
                equipment.getDescription(),
                equipment.getCategory(),
                equipment.getBrand(),
                equipment.getModel(),
                equipment.getDailyRate(),
                equipment.getStatus(),
                equipment.getLocation(),
                equipment.getCreatedAt(),
                equipment.getUpdatedAt());
    }
}
