package com.buildasset.contractor.service;

import com.buildasset.contractor.dto.ContractorLoginRequest;
import com.buildasset.contractor.dto.ContractorRegistrationRequest;
import com.buildasset.contractor.dto.ContractorResponse;
import com.buildasset.contractor.dto.ContractorUpdateRequest;
import com.buildasset.contractor.dto.LoginResponse;
import com.buildasset.contractor.entity.Contractor;
import com.buildasset.contractor.entity.Role;
import com.buildasset.contractor.exception.DuplicateEmailException;
import com.buildasset.contractor.exception.InvalidCredentialsException;
import com.buildasset.contractor.exception.ResourceNotFoundException;
import com.buildasset.contractor.repository.ContractorRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContractorService {

    private final ContractorRepository contractorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public ContractorService(ContractorRepository contractorRepository,
                             PasswordEncoder passwordEncoder,
                             JwtService jwtService) {
        this.contractorRepository = contractorRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public ContractorResponse register(ContractorRegistrationRequest request) {
        if (contractorRepository.existsByEmail(request.email())) {
            throw new DuplicateEmailException("Email already registered: " + request.email());
        }

        Contractor contractor = new Contractor();
        contractor.setFirstName(request.firstName().trim());
        contractor.setLastName(request.lastName().trim());
        contractor.setEmail(request.email().trim().toLowerCase());
        contractor.setPassword(passwordEncoder.encode(request.password()));
        contractor.setPhone(request.phone());
        contractor.setCompanyName(request.companyName().trim());
        contractor.setAddress(request.address());
        contractor.setRole(Role.CONTRACTOR);

        return toResponse(contractorRepository.save(contractor));
    }

    public LoginResponse login(ContractorLoginRequest request) {
        Contractor contractor = contractorRepository
                .findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), contractor.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = jwtService.generateToken(contractor);
        return new LoginResponse(token, LoginResponse.TOKEN_TYPE_BEARER,
                contractor.getId(), contractor.getEmail(), contractor.getRole().name());
    }

    public List<ContractorResponse> getAllContractors() {
        return contractorRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public ContractorResponse getContractorById(Long id) {
        Contractor contractor = findOrThrow(id);
        authorizeOwnerOrAdmin(contractor);
        return toResponse(contractor);
    }

    @Transactional
    public ContractorResponse updateContractor(Long id, ContractorUpdateRequest request) {
        Contractor contractor = findOrThrow(id);
        authorizeOwnerOrAdmin(contractor);

        String newEmail = request.email().trim().toLowerCase();
        if (!contractor.getEmail().equals(newEmail) && contractorRepository.existsByEmail(newEmail)) {
            throw new DuplicateEmailException("Email already registered: " + newEmail);
        }

        contractor.setFirstName(request.firstName().trim());
        contractor.setLastName(request.lastName().trim());
        contractor.setEmail(newEmail);
        contractor.setPhone(request.phone());
        contractor.setCompanyName(request.companyName().trim());
        contractor.setAddress(request.address());
        if (request.password() != null && !request.password().isBlank()) {
            contractor.setPassword(passwordEncoder.encode(request.password()));
        }

        return toResponse(contractorRepository.save(contractor));
    }

    @Transactional
    public void deleteContractor(Long id) {
        Contractor contractor = findOrThrow(id);
        authorizeOwnerOrAdmin(contractor);
        contractorRepository.delete(contractor);
    }

    private Contractor findOrThrow(Long id) {
        return contractorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contractor not found with id " + id));
    }

    /**
     * Simple first-review authorization: ADMIN may access any contractor,
     * CONTRACTOR may only access their own profile.
     */
    private void authorizeOwnerOrAdmin(Contractor contractor) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            throw new AccessDeniedException("Not authenticated");
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> ("ROLE_" + Role.ADMIN.name()).equals(authority.getAuthority()));
        if (isAdmin) {
            return;
        }
        if (!contractor.getEmail().equals(authentication.getName())) {
            throw new AccessDeniedException("You may only access your own profile");
        }
    }

    private ContractorResponse toResponse(Contractor contractor) {
        return new ContractorResponse(
                contractor.getId(),
                contractor.getFirstName(),
                contractor.getLastName(),
                contractor.getEmail(),
                contractor.getPhone(),
                contractor.getCompanyName(),
                contractor.getAddress(),
                contractor.getRole(),
                contractor.getCreatedAt());
    }
}
