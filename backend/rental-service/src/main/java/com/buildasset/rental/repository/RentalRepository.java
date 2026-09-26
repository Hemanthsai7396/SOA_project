package com.buildasset.rental.repository;

import com.buildasset.rental.entity.Rental;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RentalRepository extends JpaRepository<Rental, Long> {

    Optional<Rental> findByRentalNumber(String rentalNumber);

    List<Rental> findByContractorId(Long contractorId);

    List<Rental> findByEquipmentId(Long equipmentId);

    boolean existsByRentalNumber(String rentalNumber);

    long countByRentalNumberStartingWith(String rentalNumberPrefix);
}
