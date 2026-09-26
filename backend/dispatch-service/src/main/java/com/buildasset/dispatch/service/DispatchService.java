package com.buildasset.dispatch.service;

import com.buildasset.dispatch.client.EquipmentClient;
import com.buildasset.dispatch.client.EquipmentView;
import com.buildasset.dispatch.client.RentalClient;
import com.buildasset.dispatch.client.RentalView;
import com.buildasset.dispatch.dto.DispatchCreateRequest;
import com.buildasset.dispatch.dto.DispatchResponse;
import com.buildasset.dispatch.dto.DispatchStatusUpdateRequest;
import com.buildasset.dispatch.entity.Dispatch;
import com.buildasset.dispatch.entity.DispatchStatus;
import com.buildasset.dispatch.exception.DispatchNotFoundException;
import com.buildasset.dispatch.exception.EquipmentNotFoundException;
import com.buildasset.dispatch.exception.EquipmentNotAvailableException;
import com.buildasset.dispatch.exception.InvalidDispatchDateException;
import com.buildasset.dispatch.exception.InvalidDispatchStatusException;
import com.buildasset.dispatch.exception.RentalNotActiveException;
import com.buildasset.dispatch.repository.DispatchRepository;
import com.buildasset.dispatch.security.JwtAuthenticationDetails;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class DispatchService {

    /** Allowed status transitions for the first-review dispatch workflow. */
    private static final Map<DispatchStatus, Set<DispatchStatus>> ALLOWED_TRANSITIONS =
            new EnumMap<>(DispatchStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(DispatchStatus.CREATED,
                EnumSet.of(DispatchStatus.ASSIGNED, DispatchStatus.CANCELLED));
        ALLOWED_TRANSITIONS.put(DispatchStatus.ASSIGNED,
                EnumSet.of(DispatchStatus.IN_TRANSIT, DispatchStatus.CANCELLED));
        ALLOWED_TRANSITIONS.put(DispatchStatus.IN_TRANSIT,
                EnumSet.of(DispatchStatus.DELIVERED));
        ALLOWED_TRANSITIONS.put(DispatchStatus.DELIVERED, EnumSet.noneOf(DispatchStatus.class));
        ALLOWED_TRANSITIONS.put(DispatchStatus.CANCELLED, EnumSet.noneOf(DispatchStatus.class));
    }

    private final DispatchRepository dispatchRepository;
    private final RentalClient rentalClient;
    private final EquipmentClient equipmentClient;

    public DispatchService(DispatchRepository dispatchRepository,
                           RentalClient rentalClient,
                           EquipmentClient equipmentClient) {
        this.dispatchRepository = dispatchRepository;
        this.rentalClient = rentalClient;
        this.equipmentClient = equipmentClient;
    }

    @Transactional
    public DispatchResponse createDispatch(DispatchCreateRequest request) {
        if (request.estimatedArrival() != null
                && request.estimatedArrival().isBefore(request.dispatchDate().atStartOfDay())) {
            throw new InvalidDispatchDateException(
                    "estimatedArrival must not be before dispatchDate");
        }

        // Load-balanced REST call - never touches rental_db. 404 if missing.
        RentalView rental = rentalClient.getRental(request.rentalId());

        // Ownership comes from the JWT, never from the request body.
        Long callerId = currentContractorId();
        if (!isAdmin() && (callerId == null || !callerId.equals(rental.contractorId()))) {
            throw new AccessDeniedException(
                    "You may only create dispatches for your own rentals");
        }

        if (!"ACTIVE".equalsIgnoreCase(rental.status())) {
            throw new RentalNotActiveException(
                    "Only ACTIVE rentals can be dispatched (current rental status: "
                            + rental.status() + ")");
        }

        // Load-balanced REST call - never touches equipment_db.
        EquipmentView equipment = equipmentClient.getEquipment(rental.equipmentId());
        if (equipment == null) {
            throw new EquipmentNotFoundException("Equipment not found");
        }
        if (!"RENTED".equalsIgnoreCase(equipment.status())) {
            throw new EquipmentNotAvailableException(
                    "Equipment must be RENTED for dispatch (current equipment status: "
                            + equipment.status() + ")");
        }

        Dispatch dispatch = new Dispatch();
        dispatch.setDispatchNumber(nextDispatchNumber());
        dispatch.setRentalId(rental.id());
        dispatch.setEquipmentId(rental.equipmentId());
        dispatch.setContractorId(rental.contractorId());
        dispatch.setPickupLocation(request.pickupLocation().trim());
        dispatch.setDeliveryLocation(request.deliveryLocation().trim());
        dispatch.setDispatchDate(request.dispatchDate());
        dispatch.setEstimatedArrival(request.estimatedArrival());
        dispatch.setNotes(request.notes());
        dispatch.setStatus(DispatchStatus.CREATED);

        return toResponse(dispatchRepository.save(dispatch));
    }

    public List<DispatchResponse> getDispatches() {
        if (isAdmin()) {
            return dispatchRepository.findAll().stream().map(this::toResponse).toList();
        }
        Long callerId = currentContractorId();
        if (callerId == null) {
            throw new AccessDeniedException("Authenticated contractor id is missing from the token");
        }
        return dispatchRepository.findByContractorId(callerId).stream()
                .map(this::toResponse)
                .toList();
    }

    public DispatchResponse getDispatchById(Long id) {
        Dispatch dispatch = findOrThrow(id);
        authorizeOwnerOrAdmin(dispatch);
        return toResponse(dispatch);
    }

    public List<DispatchResponse> getDispatchesByRental(Long rentalId) {
        List<Dispatch> dispatches = dispatchRepository.findByRentalId(rentalId);
        if (isAdmin()) {
            return dispatches.stream().map(this::toResponse).toList();
        }
        Long callerId = currentContractorId();
        if (callerId == null) {
            throw new AccessDeniedException("Authenticated contractor id is missing from the token");
        }
        boolean ownedByOther = dispatches.stream()
                .anyMatch(dispatch -> !callerId.equals(dispatch.getContractorId()));
        if (ownedByOther) {
            throw new AccessDeniedException(
                    "You may only view dispatches for your own rentals");
        }
        if (dispatches.isEmpty()) {
            // No dispatch yet: confirm the rental itself belongs to the caller.
            RentalView rental = rentalClient.getRental(rentalId);
            if (!callerId.equals(rental.contractorId())) {
                throw new AccessDeniedException(
                        "You may only view dispatches for your own rentals");
            }
        }
        return dispatches.stream().map(this::toResponse).toList();
    }

    @Transactional
    public DispatchResponse updateDispatchStatus(Long id, DispatchStatusUpdateRequest request) {
        Dispatch dispatch = findOrThrow(id);
        DispatchStatus target = request.status();

        Set<DispatchStatus> allowed = ALLOWED_TRANSITIONS.get(dispatch.getStatus());
        if (allowed == null || !allowed.contains(target)) {
            throw new InvalidDispatchStatusException(
                    "Invalid dispatch status transition from " + dispatch.getStatus()
                            + " to " + target);
        }

        dispatch.setStatus(target);
        Dispatch saved = dispatchRepository.save(dispatch);

        if (target == DispatchStatus.IN_TRANSIT) {
            // Equipment moves RENTED -> DISPATCHED via Equipment Service.
            // On failure the exception rolls back this status change too.
            equipmentClient.updateStatus(saved.getEquipmentId(), "DISPATCHED");
        } else if (target == DispatchStatus.DELIVERED) {
            // Rental is still ACTIVE, so the equipment returns to RENTED;
            // Rental Service moves it to AVAILABLE when the rental completes.
            equipmentClient.updateStatus(saved.getEquipmentId(), "RENTED");
        }

        return toResponse(saved);
    }

    private Dispatch findOrThrow(Long id) {
        return dispatchRepository.findById(id)
                .orElseThrow(() -> new DispatchNotFoundException("Dispatch not found with id " + id));
    }

    private void authorizeOwnerOrAdmin(Dispatch dispatch) {
        if (isAdmin()) {
            return;
        }
        Long callerId = currentContractorId();
        if (callerId == null || !callerId.equals(dispatch.getContractorId())) {
            throw new AccessDeniedException("You may only view your own dispatches");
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

    private String nextDispatchNumber() {
        String prefix = "DSP-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-";
        long existing = dispatchRepository.countByDispatchNumberStartingWith(prefix);
        for (int i = 0; i < 100; i++) {
            String candidate = prefix + String.format("%04d", existing + 1 + i);
            if (!dispatchRepository.existsByDispatchNumber(candidate)) {
                return candidate;
            }
        }
        return prefix + System.currentTimeMillis();
    }

    private DispatchResponse toResponse(Dispatch dispatch) {
        return new DispatchResponse(
                dispatch.getId(),
                dispatch.getDispatchNumber(),
                dispatch.getRentalId(),
                dispatch.getEquipmentId(),
                dispatch.getContractorId(),
                dispatch.getPickupLocation(),
                dispatch.getDeliveryLocation(),
                dispatch.getDispatchDate(),
                dispatch.getEstimatedArrival(),
                dispatch.getStatus(),
                dispatch.getNotes(),
                dispatch.getCreatedAt(),
                dispatch.getUpdatedAt());
    }
}
