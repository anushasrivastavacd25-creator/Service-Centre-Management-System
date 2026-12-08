package com.example.servicecentre.repository;

import com.example.servicecentre.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByStatus(String status);
    boolean existsByCustomerId(Long customerId);
    boolean existsByVehicleNumber(String vehicleNumber);

    @Modifying @Query("update Booking b set b.customerName = :name where b.customerId = :id")
    int renameCustomer(@Param("id") Long id, @Param("name") String name);

    @Modifying @Query("update Booking b set b.vehicleNumber = :to where b.vehicleNumber = :from")
    int renameVehicle(@Param("from") String from, @Param("to") String to);
}
