package com.jobtracker.jobtracker.controller;

import com.jobtracker.jobtracker.entity.Job;
import com.jobtracker.jobtracker.service.JobService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/jobs")
public class JobController {

    private final JobService service;

    public JobController(JobService service) {
        this.service = service;
    }

    @GetMapping
    public List<Job> getJobs() {
        return service.getAllJobs();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Job> getJobById(@PathVariable Long id) {
        return service.getJobById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createJobs(@RequestBody Object payload) {
        if (payload instanceof List<?> list) {
            List<Job> jobs = new ArrayList<>();
            for (Object item : list) {
                if (item instanceof Job job) {
                    jobs.add(job);
                } else {
                    return ResponseEntity.badRequest().body("Each item must be a valid job object");
                }
            }
            return ResponseEntity.ok(service.saveJobs(jobs));
        }

        if (payload instanceof Job job) {
            return ResponseEntity.ok(service.saveJob(job));
        }

        return ResponseEntity.badRequest().body("Request body must be a job object or a list of job objects");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        if (service.getJobById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        service.deleteJob(id);
        return ResponseEntity.noContent().build();
    }
}