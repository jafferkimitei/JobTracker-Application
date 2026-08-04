package com.jobtracker.jobtracker.controller;

import com.jobtracker.jobtracker.dto.*;
import com.jobtracker.jobtracker.entity.JobStatus;
import com.jobtracker.jobtracker.entity.WorkMode;
import com.jobtracker.jobtracker.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JobService service;

    public JobController(JobService service) { this.service = service; }

    @GetMapping
    public List<JobResponse> getJobs(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) JobStatus status,
            @RequestParam(required = false) WorkMode workMode,
            @RequestParam(required = false) String sort) {
        return service.getAllJobs(query, status, workMode, sort);
    }

    @GetMapping("/{id}")
    public JobResponse getJobById(@PathVariable Long id) { return service.getJobById(id); }

    @PostMapping
    public ResponseEntity<JobResponse> createJob(@Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createJob(request));
    }

    @PutMapping("/{id}")
    public JobResponse updateJob(@PathVariable Long id, @Valid @RequestBody JobRequest request) {
        return service.updateJob(id, request);
    }

    @PatchMapping("/{id}/status")
    public JobResponse updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return service.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        service.deleteJob(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public DashboardStats getDashboardStats() { return service.getDashboardStats(); }
}