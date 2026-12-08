package com.example.servicecentre.service;

import com.example.servicecentre.entity.Technician;
import com.example.servicecentre.exception.ConflictException;
import com.example.servicecentre.exception.NotFoundException;
import com.example.servicecentre.repository.JobCardRepository;
import com.example.servicecentre.repository.TechnicianRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TechnicianService {

    private final TechnicianRepository technicians;
    private final JobCardRepository jobCards;

    public List<Technician> list() { return technicians.findAll(Sort.by(Sort.Direction.DESC, "id")); }

    public Technician get(Long id) {
        return technicians.findById(id).orElseThrow(() -> new NotFoundException("Technician " + id + " not found"));
    }

    private static String cleanPhone(String p) { return (p == null || p.isBlank()) ? null : p.trim(); }

    @Transactional
    public Technician create(Technician in) {
        in.setId(null);
        in.setName(in.getName().trim());
        in.setPhone(cleanPhone(in.getPhone()));
        if (technicians.existsByNameIgnoreCaseAndPhone(in.getName(), in.getPhone()))
            throw new ConflictException("A technician named '" + in.getName() + "' with this phone already exists");
        return technicians.save(in);
    }

    /** A rename is copied to this technician's job cards (matched by id, not by name). */
    @Transactional
    public Technician update(Long id, Technician in) {
        Technician t = get(id);
        String newName = in.getName().trim();
        String phone = cleanPhone(in.getPhone());
        if (technicians.existsByNameIgnoreCaseAndPhoneAndIdNot(newName, phone, id))
            throw new ConflictException("A technician named '" + newName + "' with this phone already exists");
        boolean renamed = !t.getName().equals(newName);
        t.setName(newName);
        t.setSpecialization(in.getSpecialization());
        t.setPhone(phone);
        t.setAvailability(in.getAvailability());
        if (in.getStatus() != null) t.setStatus(in.getStatus());
        Technician saved = technicians.saveAndFlush(t);
        if (renamed) jobCards.renameTechnician(id, newName);
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Technician t = get(id);
        if (jobCards.existsByTechnicianId(id))
            throw new ConflictException("Technician has job cards - mark them INACTIVE instead of deleting");
        technicians.delete(t);
    }
}
