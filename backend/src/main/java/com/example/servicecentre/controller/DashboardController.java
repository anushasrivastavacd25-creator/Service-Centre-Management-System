package com.example.servicecentre.controller;

import com.example.servicecentre.entity.JobCard;
import com.example.servicecentre.enums.Availability;
import com.example.servicecentre.enums.JobStatus;
import com.example.servicecentre.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Spec DASHBOARD shape: counts + recentJobCards. */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final CustomerRepository customers;
    private final VehicleRepository vehicles;
    private final BookingRepository bookings;
    private final TechnicianRepository technicians;
    private final JobCardRepository jobCards;

    @GetMapping
    public Map<String, Object> dashboard() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("totalJobCards", jobCards.count());
        out.put("openJobCards", jobCards.countByStatus(JobStatus.OPEN));
        out.put("inProgressJobCards", jobCards.countByStatus(JobStatus.IN_PROGRESS));
        out.put("completedJobCards", jobCards.countByStatus(JobStatus.COMPLETED));
        out.put("totalCustomers", customers.count());
        out.put("totalVehicles", vehicles.count());
        out.put("totalBookings", bookings.count());
        out.put("availableTechnicians", technicians.countByAvailabilityAndStatus(Availability.AVAILABLE, "ACTIVE"));
        List<JobCard> recent = jobCards.findAllByOrderByCreatedAtDescIdDesc(PageRequest.of(0, 5));
        out.put("recentJobCards", recent);
        return out;
    }
}
