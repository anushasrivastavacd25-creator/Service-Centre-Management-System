package com.example.servicecentre.service;

import com.example.servicecentre.entity.Customer;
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
public class CustomerService {

    private final CustomerRepository customers;
    private final VehicleRepository vehicles;
    private final BookingRepository bookings;
    private final JobCardRepository jobCards;

    public List<Customer> list() { return customers.findAll(Sort.by(Sort.Direction.DESC, "id")); }

    public Customer get(Long id) {
        return customers.findById(id).orElseThrow(() -> new NotFoundException("Customer " + id + " not found"));
    }

    /** Names may repeat; the same name together with the same phone may not. */
    @Transactional
    public Customer create(Customer in) {
        in.setId(null);
        in.setCustomerName(in.getCustomerName().trim());
        if (customers.existsByCustomerNameIgnoreCaseAndPhone(in.getCustomerName(), in.getPhone()))
            throw new ConflictException("A customer named '" + in.getCustomerName() + "' with phone " + in.getPhone() + " already exists");
        return customers.save(in);
    }

    /** A rename is copied to vehicles, bookings and job cards of this customer (matched by id, not by name). */
    @Transactional
    public Customer update(Long id, Customer in) {
        Customer c = get(id);
        String newName = in.getCustomerName().trim();
        if (customers.existsByCustomerNameIgnoreCaseAndPhoneAndIdNot(newName, in.getPhone(), id))
            throw new ConflictException("A customer named '" + newName + "' with phone " + in.getPhone() + " already exists");
        boolean renamed = !c.getCustomerName().equals(newName);
        c.setCustomerName(newName);
        c.setPhone(in.getPhone());
        c.setEmail(in.getEmail());
        c.setAddress(in.getAddress());
        if (in.getStatus() != null) c.setStatus(in.getStatus());
        Customer saved = customers.saveAndFlush(c);
        if (renamed) {
            vehicles.renameCustomer(id, newName);
            bookings.renameCustomer(id, newName);
            jobCards.renameCustomer(id, newName);
        }
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Customer c = get(id);
        if (vehicles.existsByCustomerId(id) || bookings.existsByCustomerId(id) || jobCards.existsByCustomerId(id))
            throw new ConflictException("Customer has vehicles, bookings or job cards - mark them INACTIVE instead of deleting");
        customers.delete(c);
    }
}
