package com.example.servicecentre.config;

import com.example.servicecentre.entity.*;
import com.example.servicecentre.enums.Availability;
import com.example.servicecentre.enums.JobStatus;
import com.example.servicecentre.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Inserts demo rows on first start (only when the customers table is empty). Disable with app.seed-demo-data=false. */
@Component
@Order(2)
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.seed-demo-data", havingValue = "true", matchIfMissing = true)
public class DemoDataSeeder implements CommandLineRunner {

    private final CustomerRepository customers;
    private final VehicleRepository vehicles;
    private final TechnicianRepository technicians;
    private final BookingRepository bookings;
    private final JobCardRepository jobCards;

    @Override
    public void run(String... args) {
        if (customers.count() > 0) return;

        Customer ravi  = customer("Ravi Kumar", "9876543210", "ravi@example.com", "Indiranagar, Bengaluru");
        Customer ravi2 = customer("Ravi Kumar", "9123409876", "ravi.k@example.com", "Koramangala, Bengaluru"); // same name, different person
        Customer anita = customer("Anita Sharma", "9123456780", "anita@example.com", "Whitefield, Bengaluru");
        Customer irfan = customer("Mohammed Irfan", "9988776655", "irfan@example.com", "Jayanagar, Bengaluru");

        vehicle("KA01AB1234", ravi, "Maruti", "Swift", 2019);
        vehicle("KA02CD5678", ravi2, "Tata", "Nexon", 2022);
        vehicle("KA05MN4321", anita, "Hyundai", "Creta", 2021);
        vehicle("KA03XY9876", irfan, "Honda", "City", 2018);

        Technician suresh  = tech("Suresh Gowda", "Engine", "9000011111", Availability.BUSY);
        Technician prakash = tech("Prakash Rao", "Electrical", "9000022222", Availability.AVAILABLE);
        Technician lakshmi = tech("Lakshmi Nair", "Body & Paint", "9000033333", Availability.AVAILABLE);

        LocalDate today = LocalDate.now();
        booking(ravi, "KA01AB1234", "Periodic Service", today.plusDays(2), "CONFIRMED", "Engine noise at idle");
        booking(ravi2, "KA02CD5678", "Wheel Alignment", today.plusDays(3), "PENDING", "Steering pulls to the left");
        booking(anita, "KA05MN4321", "Brake Service", today.plusDays(4), "PENDING", "Brake pads worn");
        booking(irfan, "KA03XY9876", "AC Repair", today.plusDays(5), "PENDING", "AC not cooling");

        job("KA01AB1234", ravi, suresh, JobStatus.IN_PROGRESS, "4500.00", "Engine noise at idle, full service");
        job("KA05MN4321", anita, prakash, JobStatus.OPEN, "2200.00", "Brake pad replacement");
        job("KA03XY9876", irfan, lakshmi, JobStatus.COMPLETED, "6800.00", "AC gas refill and compressor check");
        job("KA02CD5678", ravi2, null, JobStatus.OPEN, "1500.00", "Wheel alignment and balancing");
    }

    private Customer customer(String n, String ph, String em, String ad) {
        Customer c = new Customer();
        c.setCustomerName(n); c.setPhone(ph); c.setEmail(em); c.setAddress(ad);
        return customers.save(c);
    }

    private void vehicle(String no, Customer owner, String make, String model, int year) {
        Vehicle v = new Vehicle();
        v.setVehicleNumber(no); v.setCustomerId(owner.getId()); v.setCustomerName(owner.getCustomerName());
        v.setMake(make); v.setModel(model); v.setYear(year);
        vehicles.save(v);
    }

    private Technician tech(String n, String spec, String ph, Availability a) {
        Technician t = new Technician();
        t.setName(n); t.setSpecialization(spec); t.setPhone(ph); t.setAvailability(a);
        return technicians.save(t);
    }

    private void booking(Customer cust, String veh, String type, LocalDate d, String status, String notes) {
        Booking b = new Booking();
        b.setCustomerId(cust.getId()); b.setCustomerName(cust.getCustomerName()); b.setVehicleNumber(veh);
        b.setServiceType(type); b.setBookingDate(d); b.setStatus(status); b.setNotes(notes);
        bookings.save(b);
    }

    private void job(String veh, Customer cust, Technician tech, JobStatus s, String cost, String issue) {
        JobCard j = new JobCard();
        j.setVehicleNumber(veh);
        j.setCustomerId(cust.getId()); j.setCustomerName(cust.getCustomerName());
        if (tech != null) { j.setTechnicianId(tech.getId()); j.setTechnicianName(tech.getName()); }
        j.setStatus(s);
        j.setEstimatedCost(new BigDecimal(cost)); j.setIssueDescription(issue);
        jobCards.save(j);
    }
}
