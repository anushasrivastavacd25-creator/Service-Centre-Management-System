package com.example.servicecentre.controller;

import com.example.servicecentre.exception.UnauthorizedException;
import com.example.servicecentre.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService auth;

    public record LoginRequest(
            @NotBlank(message = "Username is required") String username,
            @NotBlank(message = "Password is required") String password) {}

    public record RegisterRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100, message = "Full name is too long") String fullName,
            @NotBlank(message = "Username is required") @Size(min = 3, max = 50, message = "Username must be 3-50 characters") String username,
            @NotBlank(message = "Password is required") @Size(min = 6, max = 100, message = "Password must be at least 6 characters") String password) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthService.LoginResult register(@Valid @RequestBody RegisterRequest r) {
        return auth.register(r.fullName(), r.username(), r.password());
    }

    @PostMapping("/login")
    public AuthService.LoginResult login(@Valid @RequestBody LoginRequest r) {
        return auth.login(r.username(), r.password());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@RequestHeader(value = "Authorization", required = false) String header) {
        auth.logout(header);
    }

    /** Who is signed in (also used by the web app to check that a stored token is still valid). */
    @GetMapping("/me")
    public AuthService.Session me(@RequestHeader(value = "Authorization", required = false) String header) {
        return auth.authenticate(header).orElseThrow(() -> new UnauthorizedException("Please sign in to continue"));
    }
}
