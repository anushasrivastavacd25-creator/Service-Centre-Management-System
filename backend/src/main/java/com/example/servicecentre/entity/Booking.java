package com.example.servicecentre.entity;

import com.example.servicecentre.util.NumberGenerator;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

/** Table bookings. The customer is referenced by customerId; customerName is filled in by the server. */
@Entity
@Table(name = "bookings")
@Getter @Setter @NoArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Customer is required")
    @Column(nullable = false)
    private Long customerId;

    @Column(nullable = false, length = 100)
    private String customerName;

    @NotBlank(message = "Vehicle number is required")
    @Column(nullable = false, length = 20)
    private String vehicleNumber;

    @NotBlank(message = "Service type is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String serviceType;

    @NotNull(message = "Booking date is required")
    @Column(nullable = false)
    private LocalDate bookingDate;

    @Pattern(regexp = "^(PENDING|CONFIRMED|COMPLETED|CANCELLED)$",
             message = "Status must be PENDING, CONFIRMED, COMPLETED or CANCELLED")
    @Column(nullable = false, length = 20)
    private String status = "PENDING";

    @Size(max = 500, message = "Notes must be at most 500 characters")
    @Column(length = 500)
    private String notes;

    public void setVehicleNumber(String v) { this.vehicleNumber = NumberGenerator.vehicleNo(v); }
}
