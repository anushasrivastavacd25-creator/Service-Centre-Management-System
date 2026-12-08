package com.example.servicecentre.controller;

import com.example.servicecentre.entity.Technician;
import com.example.servicecentre.service.TechnicianService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/technicians")
@RequiredArgsConstructor
public class TechnicianController {
    private final TechnicianService service;

    @GetMapping public List<Technician> all() { return service.list(); }
    @GetMapping("/{id}") public Technician one(@PathVariable Long id) { return service.get(id); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Technician create(@Valid @RequestBody Technician t) { return service.create(t); }

    @PutMapping("/{id}")
    public Technician update(@PathVariable Long id, @Valid @RequestBody Technician t) { return service.update(id, t); }

    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
