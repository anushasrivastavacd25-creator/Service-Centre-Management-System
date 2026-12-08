package com.example.servicecentre.repository;

import com.example.servicecentre.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    boolean existsByCustomerNameIgnoreCaseAndPhone(String customerName, String phone);
    boolean existsByCustomerNameIgnoreCaseAndPhoneAndIdNot(String customerName, String phone, Long id);
}
