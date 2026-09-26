package com.buildasset.dispatch.repository;

import com.buildasset.dispatch.entity.Dispatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DispatchRepository extends JpaRepository<Dispatch, Long> {

    Optional<Dispatch> findByDispatchNumber(String dispatchNumber);

    List<Dispatch> findByRentalId(Long rentalId);

    List<Dispatch> findByContractorId(Long contractorId);

    boolean existsByDispatchNumber(String dispatchNumber);

    long countByDispatchNumberStartingWith(String dispatchNumberPrefix);
}
