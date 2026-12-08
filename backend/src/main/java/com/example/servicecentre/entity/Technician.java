package com.example.servicecentre.entity;

import com.example.servicecentre.enums.Availability;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Table technicians. Names may repeat (id is the key); the same name + phone pair cannot be entered twice. */
@Entity
@Table(name = "technicians",
       uniqueConstraints = @UniqueConstraint(name = "uk_technician_name_phone", columnNames = {"name", "phone"}))
@Getter @Setter @NoArgsConstructor
public class Technician {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 100, message = "Name must be 2 to 100 characters")
    @Column(nullable = false, length = 100)
    private String name;

    @Size(max = 100)
    @Column(length = 100)
    private String specialization;

    @Pattern(regexp = "^$|^\\d{10}$", message = "Phone must be exactly 10 digits")
    @Column(length = 10)
    private String phone;

    @NotNull(message = "Availability is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Availability availability = Availability.AVAILABLE;

    @Pattern(regexp = "^(ACTIVE|INACTIVE)$", message = "Status must be ACTIVE or INACTIVE")
    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";
}
