package com.example.servicecentre.config;

import com.example.servicecentre.entity.AppUser;
import com.example.servicecentre.repository.AppUserRepository;
import com.example.servicecentre.util.PasswordHasher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/** Creates the first sign-in account when the users table is empty. Change the password with env ADMIN_PASS before first start. */
@Slf4j
@Component
@Order(1)
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final AppUserRepository users;

    @Value("${app.auth.admin-username:admin}")
    private String username;

    @Value("${app.auth.admin-password:admin123}")
    private String password;

    @Override
    public void run(String... args) {
        if (users.count() > 0) return;
        AppUser u = new AppUser();
        u.setUsername(username);
        u.setPasswordHash(PasswordHasher.hash(password));
        u.setFullName("Administrator");
        u.setRole("ADMIN");
        users.save(u);
        log.info("Created sign-in account '{}'. Change the default password before using this anywhere but your own PC.", username);
    }
}
