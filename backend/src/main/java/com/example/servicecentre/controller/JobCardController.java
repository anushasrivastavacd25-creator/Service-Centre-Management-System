package com.example.servicecentre.controller;

import com.example.servicecentre.entity.JobCard;
import com.example.servicecentre.enums.JobStatus;
import com.example.servicecentre.service.JobCardService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job-cards")
@RequiredArgsConstructor
public class JobCardController {
    private final JobCardService service;

    public record StatusRequest(@NotNull(message = "Status is required") JobStatus status) {}

    @GetMapping public List<JobCard> all(@RequestParam(required = false) JobStatus status) { return service.list(status); }
    @GetMapping("/{id}") public JobCard one(@PathVariable Long id) { return service.get(id); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public JobCard create(@Valid @RequestBody JobCard j) { return service.create(j); }

    @PutMapping("/{id}")
    public JobCard update(@PathVariable Long id, @Valid @RequestBody JobCard j) { return service.update(id, j); }

    @PatchMapping("/{id}/status")
    public JobCard status(@PathVariable Long id, @Valid @RequestBody StatusRequest r) {
        return service.changeStatus(id, r.status());
    }

    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
