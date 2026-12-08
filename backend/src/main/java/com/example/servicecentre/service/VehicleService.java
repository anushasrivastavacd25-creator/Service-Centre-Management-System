package com.example.servicecentre.service;

import com.example.servicecentre.entity.Customer;
import com.example.servicecentre.entity.Vehicle;
import com.example.servicecentre.exception.BadRequestException;
import com.example.servicecentre.exception.ConflictException;
import com.example.servicecentre.exception.NotFoundException;
import com.example.servicecentre.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicles;
    private final CustomerRepository customers;
    private final BookingRepository bookings;
    private final JobCardRepository jobCards;

    public List<Vehicle> list() { return vehicles.findAll(Sort.by(Sort.Direction.DESC, "id")); }

    public Vehicle get(Long id) {
        return vehicles.findById(id).orElseThrow(() -> new NotFoundException("Vehicle " + id + " not found"));
    }

    /** Sets the owner's name on the vehicle from its customerId. */
    private void applyOwner(Vehicle v) {
        Customer c = customers.findById(v.getCustomerId())
                .orElseThrow(() -> new BadRequestException("Customer " + v.getCustomerId() + " does not exist - add the customer first"));
        v.setCustomerName(c.getCustomerName());
    }

    @Transactional
    public Vehicle create(Vehicle in) {
        in.setId(null);
        applyOwner(in);
        if (vehicles.existsByVehicleNumber(in.getVehicleNumber()))
            throw new ConflictException("Vehicle " + in.getVehicleNumber() + " is already registered");
        return vehicles.save(in);
    }

    @Transactional
    public Vehicle update(Long id, Vehicle in) {
        Vehicle v = get(id);
        applyOwner(in);
        if (vehicles.existsByVehicleNumberAndIdNot(in.getVehicleNumber(), id))
            throw new ConflictException("Vehicle " + in.getVehicleNumber() + " is already registered");
        String oldNo = v.getVehicleNumber();
        v.setVehicleNumber(in.getVehicleNumber());
        v.setCustomerId(in.getCustomerId());
        v.setCustomerName(in.getCustomerName());
        v.setMake(in.getMake());
        v.setModel(in.getModel());
        v.setYear(in.getYear());
        if (in.getStatus() != null) v.setStatus(in.getStatus());
        Vehicle saved = vehicles.saveAndFlush(v);
        if (!oldNo.equals(saved.getVehicleNumber())) {
            bookings.renameVehicle(oldNo, saved.getVehicleNumber());
            jobCards.renameVehicle(oldNo, saved.getVehicleNumber());
        }
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Vehicle v = get(id);
        if (bookings.existsByVehicleNumber(v.getVehicleNumber()) || jobCards.existsByVehicleNumber(v.getVehicleNumber()))
            throw new ConflictException("Vehicle has bookings or job cards - mark it INACTIVE instead of deleting");
        vehicles.delete(v);
    }
}
