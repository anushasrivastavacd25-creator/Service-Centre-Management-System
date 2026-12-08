package com.example.servicecentre.entity;

import com.example.servicecentre.util.NumberGenerator;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Table vehicles. The owner is referenced by customerId; customerName is filled in by the server. */
@Entity
@Table(name = "vehicles")
@Getter @Setter @NoArgsConstructor
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Vehicle number is required")
    @Pattern(regexp = "^[A-Z]{2}\\d{1,2}[A-Z]{0,3}\\d{4}$", message = "Vehicle number must look like KA01AB1234")
    @Column(nullable = false, unique = true, length = 20)
    private String vehicleNumber;

    @NotNull(message = "Customer is required")
    @Column(nullable = false)
    private Long customerId;

    /** Copy of the owner's name (spec field); set by the server from customerId. */
    @Column(nullable = false, length = 100)
    private String customerName;

    @NotBlank(message = "Make is required")
    @Size(max = 50)
    @Column(nullable = false, length = 50)
    private String make;

    @NotBlank(message = "Model is required")
    @Size(max = 50)
    @Column(nullable = false, length = 50)
    private String model;

    @NotNull(message = "Year is required")
    @Min(value = 1980, message = "Year must be 1980 or later")
    @Max(value = 2100, message = "Year is out of range")
    @Column(nullable = false)
    private Integer year;

    @Pattern(regexp = "^(ACTIVE|INACTIVE)$", message = "Status must be ACTIVE or INACTIVE")
    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    public void setVehicleNumber(String v) { this.vehicleNumber = NumberGenerator.vehicleNo(v); }
}
