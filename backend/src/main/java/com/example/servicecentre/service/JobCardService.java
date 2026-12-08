package com.example.servicecentre.service;

import com.example.servicecentre.entity.Customer;
import com.example.servicecentre.entity.JobCard;
import com.example.servicecentre.entity.Technician;
import com.example.servicecentre.entity.Vehicle;
import com.example.servicecentre.enums.Availability;
import com.example.servicecentre.enums.JobStatus;
import com.example.servicecentre.exception.BadRequestException;
import com.example.servicecentre.exception.ConflictException;
import com.example.servicecentre.exception.NotFoundException;
import com.example.servicecentre.repository.CustomerRepository;
import com.example.servicecentre.repository.JobCardRepository;
import com.example.servicecentre.repository.TechnicianRepository;
import com.example.servicecentre.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class JobCardService {

    private final JobCardRepository jobCards;
    private final CustomerRepository customers;
    private final VehicleRepository vehicles;
    private final TechnicianRepository technicians;

    public List<JobCard> list(JobStatus status) {
        return status == null ? jobCards.findAll(Sort.by(Sort.Direction.DESC, "id")) : jobCards.findByStatus(status);
    }

    public JobCard get(Long id) {
        return jobCards.findById(id).orElseThrow(() -> new NotFoundException("Job card " + id + " not found"));
    }

    /**
     * Customer and vehicle must exist and the vehicle must belong to the customer; the technician (if any) must
     * exist and be ACTIVE. The customerName / technicianName copies are set from the ids.
     */
    private void validateReferences(JobCard j) {
        Customer c = customers.findById(j.getCustomerId())
                .orElseThrow(() -> new BadRequestException("Customer " + j.getCustomerId() + " does not exist"));
        Vehicle v = vehicles.findByVehicleNumber(j.getVehicleNumber())
                .orElseThrow(() -> new BadRequestException("Vehicle " + j.getVehicleNumber() + " is not registered"));
        if (!c.getId().equals(v.getCustomerId()))
            throw new BadRequestException("Vehicle " + v.getVehicleNumber() + " does not belong to the selected customer");
        j.setCustomerName(c.getCustomerName());

        if (j.getTechnicianId() != null) {
            Technician t = technicians.findById(j.getTechnicianId())
                    .orElseThrow(() -> new BadRequestException("Technician " + j.getTechnicianId() + " does not exist"));
            if (!"ACTIVE".equals(t.getStatus()))
                throw new BadRequestException("Technician '" + t.getName() + "' is inactive");
            j.setTechnicianName(t.getName());
        } else {
            j.setTechnicianName(null);
        }
        if ((j.getStatus() == JobStatus.IN_PROGRESS || j.getStatus() == JobStatus.COMPLETED) && j.getTechnicianId() == null)
            throw new BadRequestException("Allocate a technician before starting or completing the job");
    }

    @Transactional
    public JobCard create(JobCard in) {
        in.setId(null);
        in.setCreatedAt(null);
        in.setJobCardNumber(null);          // always server-generated
        validateReferences(in);
        JobCard saved = jobCards.saveAndFlush(in);
        sync(saved.getTechnicianId());
        return saved;
    }

    @Transactional
    public JobCard update(Long id, JobCard in) {
        JobCard j = get(id);
        Long previousTech = j.getTechnicianId();
        validateReferences(in);
        j.setCustomerId(in.getCustomerId());
        j.setCustomerName(in.getCustomerName());
        j.setVehicleNumber(in.getVehicleNumber());
        j.setTechnicianId(in.getTechnicianId());
        j.setTechnicianName(in.getTechnicianName());
        j.setStatus(in.getStatus());
        j.setEstimatedCost(in.getEstimatedCost());
        j.setIssueDescription(in.getIssueDescription());
        JobCard saved = jobCards.saveAndFlush(j);
        sync(previousTech);
        sync(saved.getTechnicianId());
        return saved;
    }

    @Transactional
    public JobCard changeStatus(Long id, JobStatus next) {
        JobCard j = get(id);
        if (next != JobStatus.OPEN && j.getTechnicianId() == null)
            throw new BadRequestException("Allocate a technician before starting or completing the job");
        j.setStatus(next);
        JobCard saved = jobCards.saveAndFlush(j);
        sync(saved.getTechnicianId());
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        JobCard j = get(id);
        if (j.getStatus() == JobStatus.COMPLETED)
            throw new ConflictException("Completed job cards cannot be deleted");
        Long tech = j.getTechnicianId();
        jobCards.delete(j);
        jobCards.flush();
        sync(tech);
    }

    /** BUSY while the technician has any IN_PROGRESS job, otherwise AVAILABLE (ON_LEAVE is left alone). */
    private void sync(Long technicianId) {
        if (technicianId == null) return;
        technicians.findById(technicianId).ifPresent(t -> {
            if (t.getAvailability() == Availability.ON_LEAVE) return;
            boolean busy = jobCards.existsByTechnicianIdAndStatus(technicianId, JobStatus.IN_PROGRESS);
            t.setAvailability(busy ? Availability.BUSY : Availability.AVAILABLE);
            technicians.save(t);
        });
    }
}
