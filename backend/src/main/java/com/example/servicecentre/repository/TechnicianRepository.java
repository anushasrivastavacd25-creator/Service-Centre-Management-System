package com.example.servicecentre.repository;

import com.example.servicecentre.entity.Technician;
import com.example.servicecentre.enums.Availability;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TechnicianRepository extends JpaRepository<Technician, Long> {
    boolean existsByNameIgnoreCaseAndPhone(String name, String phone);
    boolean existsByNameIgnoreCaseAndPhoneAndIdNot(String name, String phone, Long id);
    long countByAvailabilityAndStatus(Availability availability, String status);
}
