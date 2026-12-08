package com.example.servicecentre.service;

import com.example.servicecentre.entity.Booking;
import com.example.servicecentre.entity.Customer;
import com.example.servicecentre.entity.Vehicle;
import com.example.servicecentre.exception.BadRequestException;
import com.example.servicecentre.exception.NotFoundException;
import com.example.servicecentre.repository.BookingRepository;
import com.example.servicecentre.repository.CustomerRepository;
import com.example.servicecentre.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookings;
    private final VehicleRepository vehicles;
    private final CustomerRepository customers;

    public List<Booking> list(String status) {
        return (status == null || status.isBlank())
                ? bookings.findAll(Sort.by(Sort.Direction.DESC, "bookingDate", "id"))
                : bookings.findByStatus(status);
    }

    public Booking get(Long id) {
        return bookings.findById(id).orElseThrow(() -> new NotFoundException("Booking " + id + " not found"));
    }

    /** The customer must exist, the vehicle must be registered and must belong to that customer (matched by id). */
    private void checkReferences(Booking b) {
        Customer c = customers.findById(b.getCustomerId())
                .orElseThrow(() -> new BadRequestException("Customer " + b.getCustomerId() + " does not exist"));
        Vehicle v = vehicles.findByVehicleNumber(b.getVehicleNumber())
                .orElseThrow(() -> new BadRequestException("Vehicle " + b.getVehicleNumber() + " is not registered"));
        if (!c.getId().equals(v.getCustomerId()))
            throw new BadRequestException("Vehicle " + v.getVehicleNumber() + " does not belong to the selected customer");
        b.setCustomerName(c.getCustomerName());
    }

    @Transactional
    public Booking create(Booking in) {
        in.setId(null);
        if (in.getBookingDate().isBefore(LocalDate.now()))
            throw new BadRequestException("Booking date cannot be in the past");
        checkReferences(in);
        return bookings.save(in);
    }

    @Transactional
    public Booking update(Long id, Booking in) {
        Booking b = get(id);
        checkReferences(in);
        b.setCustomerId(in.getCustomerId());
        b.setCustomerName(in.getCustomerName());
        b.setVehicleNumber(in.getVehicleNumber());
        b.setServiceType(in.getServiceType());
        b.setBookingDate(in.getBookingDate());
        if (in.getStatus() != null) b.setStatus(in.getStatus());
        b.setNotes(in.getNotes());
        return bookings.save(b);
    }

    @Transactional
    public void delete(Long id) { bookings.delete(get(id)); }
}
