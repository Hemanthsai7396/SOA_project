package com.buildasset.contractor.config;

import com.buildasset.contractor.entity.Contractor;
import com.buildasset.contractor.entity.Role;
import com.buildasset.contractor.repository.ContractorRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds a development ADMIN account when the development profile is active.
 * Idempotent: checks for existing user by email to prevent duplicate accounts on restart.
 * Keeps plaintext credentials confined to the development configuration.
 */
@Component
@Profile({"dev", "development", "default"})
public class DevelopmentDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevelopmentDataSeeder.class);

    private final ContractorRepository contractorRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${seed.admin.email:admin@buildasset.local}")
    private String adminEmail;

    @Value("${seed.admin.password:Admin@12345}")
    private String adminPassword;

    @Value("${seed.admin.first-name:Dev}")
    private String adminFirstName;

    @Value("${seed.admin.last-name:Admin}")
    private String adminLastName;

    @Value("${seed.admin.company-name:BuildAsset Logistics}")
    private String adminCompanyName;

    public DevelopmentDataSeeder(ContractorRepository contractorRepository,
                                 PasswordEncoder passwordEncoder) {
        this.contractorRepository = contractorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        String normalizedEmail = adminEmail.trim().toLowerCase();

        contractorRepository.findByEmail(normalizedEmail).ifPresentOrElse(
                existing -> {
                    boolean updated = false;
                    if (existing.getRole() != Role.ADMIN) {
                        existing.setRole(Role.ADMIN);
                        updated = true;
                    }
                    if (!passwordEncoder.matches(adminPassword, existing.getPassword())) {
                        existing.setPassword(passwordEncoder.encode(adminPassword));
                        updated = true;
                    }
                    if (updated) {
                        contractorRepository.save(existing);
                        log.info("Development admin account synchronized and updated: {}", normalizedEmail);
                    } else {
                        log.info("Development admin account already up-to-date: {}", normalizedEmail);
                    }
                },
                () -> {
                    Contractor admin = new Contractor();
                    admin.setEmail(normalizedEmail);
                    admin.setPassword(passwordEncoder.encode(adminPassword));
                    admin.setFirstName(adminFirstName);
                    admin.setLastName(adminLastName);
                    admin.setCompanyName(adminCompanyName);
                    admin.setRole(Role.ADMIN);
                    contractorRepository.save(admin);
                    log.info("Created development admin account: {}", normalizedEmail);
                }
        );
    }
}
