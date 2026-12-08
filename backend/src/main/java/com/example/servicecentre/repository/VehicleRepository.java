package com.example.servicecentre.repository;

import com.example.servicecentre.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    Optional<Vehicle> findByVehicleNumber(String vehicleNumber);
    boolean existsByVehicleNumber(String vehicleNumber);
    boolean existsByVehicleNumberAndIdNot(String vehicleNumber, Long id);
    boolean existsByCustomerId(Long customerId);

    @Modifying @Query("update Vehicle v set v.customerName = :name where v.customerId = :id")
    int renameCustomer(@Param("id") Long id, @Param("name") String name);
}
