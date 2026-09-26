package com.buildasset.rental.service;

import com.buildasset.rental.client.EquipmentClient;
import com.buildasset.rental.client.EquipmentView;
import com.buildasset.rental.dto.RentalCreateRequest;
import com.buildasset.rental.dto.RentalResponse;
import com.buildasset.rental.dto.RentalUpdateStatusRequest;
import com.buildasset.rental.entity.Rental;
import com.buildasset.rental.entity.RentalStatus;
import com.buildasset.rental.exception.EquipmentNotFoundException;
import com.buildasset.rental.exception.EquipmentServiceException;
import com.buildasset.rental.exception.EquipmentUnavailableException;
import com.buildasset.rental.exception.InvalidRentalDateException;
import com.buildasset.rental.exception.InvalidRentalStatusException;
import com.buildasset.rental.exception.RentalNotFoundException;
import com.buildasset.rental.repository.RentalRepository;
import com.buildasset.rental.security.JwtAuthenticationDetails;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class RentalService {

    private static final Map<RentalStatus, Set<RentalStatus>> ALLOWED_TRANSITIONS =
            new EnumMap<>(RentalStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(RentalStatus.REQUESTED,
                EnumSet.of(RentalStatus.CONFIRMED, RentalStatus.CANCELLED));
        ALLOWED_TRANSITIONS.put(RentalStatus.CONFIRMED,
                EnumSet.of(RentalStatus.ACTIVE, RentalStatus.CANCELLED));
        ALLOWED_TRANSITIONS.put(RentalStatus.ACTIVE, EnumSet.of(RentalStatus.COMPLETED));
        ALLOWED_TRANSITIONS.put(RentalStatus.COMPLETED, EnumSet.noneOf(RentalStatus.class));
        ALLOWED_TRANSITIONS.put(RentalStatus.CANCELLED, EnumSet.noneOf(RentalStatus.class));
    }

    private final RentalRepository rentalRepository;
    private final EquipmentClient equipmentClient;

    public RentalService(RentalRepository rentalRepository, EquipmentClient equipmentClient) {
        this.rentalRepository = rentalRepository;
        this.equipmentClient = equipmentClient;
    }

    @Transactional
    public RentalResponse createRental(RentalCreateRequest request) {
        Long callerId = currentContractorId();
        if (!isAdmin() && (callerId == null || !callerId.equals(request.contractorId()))) {
            throw new AccessDeniedException("You may only create rentals for your own contractor account");
        }

        if (request.endDate().isBefore(request.startDate())) {
            throw new InvalidRentalDateException("endDate must be on or after startDate");
        }

        // Load-balanced REST call - never touches equipment_db.
        EquipmentView equipment = equipmentClient.getEquipment(request.equipmentId());
        if (equipment == null) {
            throw new EquipmentNotFoundException("Equipment not found");
        }

        if (!"AVAILABLE".equalsIgnoreCase(equipment.status())) {
            throw new EquipmentUnavailableException(
                    "Equipment " + equipment.equipmentCode()
                            + " is not available for rental (current status: " + equipment.status() + ")");
        }

        // Inclusive dates: 2026-10-01 -> 2026-10-05 = 5 days.
        long durationDays = ChronoUnit.DAYS.between(request.startDate(), request.endDate()) + 1;
        BigDecimal totalAmount = equipment.dailyRate().multiply(BigDecimal.valueOf(durationDays));

        Rental rental = new Rental();
        rental.setRentalNumber(nextRentalNumber());
        rental.setContractorId(request.contractorId());
        rental.setEquipmentId(request.equipmentId());
        rental.setStartDate(request.startDate());
        rental.setEndDate(request.endDate());
        rental.setDurationDays((int) durationDays);
        rental.setDailyRate(equipment.dailyRate());
        rental.setTotalAmount(totalAmount);
        rental.setStatus(RentalStatus.REQUESTED);
        Rental saved = rentalRepository.save(rental);

        try {
            equipmentClient.updateStatus(equipment.id(), "RENTED");
        } catch (RuntimeException ex) {
            // Compensation: remove the just-created rental, then report failure.
            rentalRepository.delete(saved);
            throw new EquipmentServiceException(
                    "Rental was not created because the equipment status update failed: "
                            + ex.getMessage(), ex);
        }

        return toResponse(saved);
    }

    public List<RentalResponse> getRentals() {
        if (isAdmin()) {
            return rentalRepository.findAll().stream().map(this::toResponse).toList();
        }
        Long callerId = currentContractorId();
        if (callerId == null) {
            throw new AccessDeniedException("Authenticated contractor id is missing from the token");
        }
        return rentalRepository.findByContractorId(callerId).stream()
                .map(this::toResponse)
                .toList();
    }

    public RentalResponse getRentalById(Long id) {
        Rental rental = findOrThrow(id);
        authorizeOwnerOrAdmin(rental);
        return toResponse(rental);
    }

    public List<RentalResponse> getRentalsByContractor(Long contractorId) {
        Long callerId = currentContractorId();
        if (!isAdmin() && (callerId == null || !callerId.equals(contractorId))) {
            throw new AccessDeniedException("You may only view your own rentals");
        }
        return rentalRepository.findByContractorId(contractorId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public RentalResponse updateRentalStatus(Long id, RentalUpdateStatusRequest request) {
        Rental rental = findOrThrow(id);
        RentalStatus target = request.status();

        Set<RentalStatus> allowed = ALLOWED_TRANSITIONS.get(rental.getStatus());
        if (allowed == null || !allowed.contains(target)) {
            throw new InvalidRentalStatusException(
                    "Invalid rental status transition from " + rental.getStatus() + " to " + target);
        }

        rental.setStatus(target);
        Rental saved = rentalRepository.save(rental);

        if (target == RentalStatus.COMPLETED || target == RentalStatus.CANCELLED) {
            // Release the equipment back to AVAILABLE via Equipment Service.
            // On failure the exception rolls back this status change too.
            equipmentClient.updateStatus(saved.getEquipmentId(), "AVAILABLE");
        }

        return toResponse(saved);
    }

    private Rental findOrThrow(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() -> new RentalNotFoundException("Rental not found with id " + id));
    }

    private void authorizeOwnerOrAdmin(Rental rental) {
        if (isAdmin()) {
            return;
        }
        Long callerId = currentContractorId();
        if (callerId == null || !callerId.equals(rental.getContractorId())) {
            throw new AccessDeniedException("You may only view your own rentals");
        }
    }

    private boolean isAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }

    private Long currentContractorId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null
                && authentication.getDetails() instanceof JwtAuthenticationDetails details) {
            return details.contractorId();
        }
        return null;
    }

    private String nextRentalNumber() {
        String prefix = "RNT-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-";
        long existing = rentalRepository.countByRentalNumberStartingWith(prefix);
        for (int i = 0; i < 100; i++) {
            String candidate = prefix + String.format("%04d", existing + 1 + i);
            if (!rentalRepository.existsByRentalNumber(candidate)) {
                return candidate;
            }
        }
        return prefix + System.currentTimeMillis();
    }

    private RentalResponse toResponse(Rental rental) {
        return new RentalResponse(
                rental.getId(),
                rental.getRentalNumber(),
                rental.getContractorId(),
                rental.getEquipmentId(),
                rental.getStartDate(),
                rental.getEndDate(),
                rental.getDurationDays(),
                rental.getDailyRate(),
                rental.getTotalAmount(),
                rental.getStatus(),
                rental.getCreatedAt(),
                rental.getUpdatedAt());
    }
}