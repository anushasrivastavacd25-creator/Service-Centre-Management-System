package com.example.servicecentre.repository;

import com.example.servicecentre.entity.JobCard;
import com.example.servicecentre.enums.JobStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface JobCardRepository extends JpaRepository<JobCard, Long> {
    List<JobCard> findByStatus(JobStatus status);
    long countByStatus(JobStatus status);
    boolean existsByCustomerId(Long customerId);
    boolean existsByVehicleNumber(String vehicleNumber);
    boolean existsByTechnicianId(Long technicianId);
    boolean existsByTechnicianIdAndStatus(Long technicianId, JobStatus status);
    List<JobCard> findAllByOrderByCreatedAtDescIdDesc(Pageable page);

    @Modifying @Query("update JobCard j set j.customerName = :name where j.customerId = :id")
    int renameCustomer(@Param("id") Long id, @Param("name") String name);

    @Modifying @Query("update JobCard j set j.vehicleNumber = :to where j.vehicleNumber = :from")
    int renameVehicle(@Param("from") String from, @Param("to") String to);

    @Modifying @Query("update JobCard j set j.technicianName = :name where j.technicianId = :id")
    int renameTechnician(@Param("id") Long id, @Param("name") String name);
}
