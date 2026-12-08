package com.example.servicecentre.service;

import com.example.servicecentre.entity.AppUser;
import com.example.servicecentre.exception.BadRequestException;
import com.example.servicecentre.exception.ConflictException;
import com.example.servicecentre.exception.UnauthorizedException;
import com.example.servicecentre.repository.AppUserRepository;
import com.example.servicecentre.util.PasswordHasher;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/** Username/password sign-in that hands out an opaque bearer token. Sessions live in memory (a restart signs everyone out). */
@Service
@RequiredArgsConstructor
public class AuthService {

    public record Session(String username, String fullName, String role, Instant expires) {}
    public record LoginResult(String token, String username, String fullName, String role) {}

    private static final SecureRandom RNG = new SecureRandom();
    /** Verified against when the username is unknown, so response time does not reveal which usernames exist. */
    private static final String DUMMY_HASH = PasswordHasher.hash("not-a-real-password");

    private final AppUserRepository users;
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    @Value("${app.auth.session-hours:8}")
    private long sessionHours;

    /** Creates a new account (password stored as a PBKDF2 hash) and signs the new user in. */
    public LoginResult register(String fullName, String username, String password) {
        String name = fullName == null ? "" : fullName.trim();
        String uname = username == null ? "" : username.trim();
        if (name.isEmpty()) throw new BadRequestException("Full name is required");
        if (!uname.matches("[A-Za-z0-9._-]{3,50}"))
            throw new BadRequestException("Username must be 3-50 characters: letters, digits, dot, dash or underscore");
        if (password == null || password.length() < 6)
            throw new BadRequestException("Password must be at least 6 characters");
        if (users.findByUsernameIgnoreCase(uname).isPresent())
            throw new ConflictException("Username '" + uname + "' is already taken");

        AppUser u = new AppUser();
        u.setUsername(uname);
        u.setFullName(name);
        u.setPasswordHash(PasswordHasher.hash(password));
        u.setRole("USER");
        try {
            users.save(u);
        } catch (DataIntegrityViolationException e) {
            throw new ConflictException("Username '" + uname + "' is already taken");
        }
        return login(uname, password);
    }

    public LoginResult login(String username, String password) {
        Optional<AppUser> user = users.findByUsernameIgnoreCase(username == null ? "" : username.trim());
        boolean ok = PasswordHasher.verify(password == null ? "" : password,
                user.map(AppUser::getPasswordHash).orElse(DUMMY_HASH));
        if (user.isEmpty() || !ok) throw new UnauthorizedException("Invalid username or password");

        Instant now = Instant.now();
        sessions.values().removeIf(s -> s.expires().isBefore(now));      // drop expired sessions
        byte[] raw = new byte[32];
        RNG.nextBytes(raw);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        AppUser u = user.get();
        sessions.put(token, new Session(u.getUsername(), u.getFullName(), u.getRole(), now.plus(sessionHours, ChronoUnit.HOURS)));
        return new LoginResult(token, u.getUsername(), u.getFullName(), u.getRole());
    }

    /** @param header the raw "Authorization" header value ("Bearer ...") */
    public Optional<Session> authenticate(String header) {
        String token = tokenOf(header);
        if (token == null) return Optional.empty();
        Session s = sessions.get(token);
        if (s == null) return Optional.empty();
        if (s.expires().isBefore(Instant.now())) {
            sessions.remove(token);
            return Optional.empty();
        }
        return Optional.of(s);
    }

    public void logout(String header) {
        String token = tokenOf(header);
        if (token != null) sessions.remove(token);
    }

    private static String tokenOf(String header) {
        if (header == null || !header.regionMatches(true, 0, "Bearer ", 0, 7)) return null;
        String t = header.substring(7).trim();
        return t.isEmpty() ? null : t;
    }
}
