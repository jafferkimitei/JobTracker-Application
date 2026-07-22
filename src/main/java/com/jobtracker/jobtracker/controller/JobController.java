package com.jobtracker.jobtracker.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class JobController {

    @GetMapping("/companies")
    public List<String> getCompanies() {
        return List.of("Google", "Microsoft", "Amazon", "Facebook");
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @GetMapping("/jobs")
    public List<Map<String, Object>> getJobs() {

        return List.of(
            Map.of(
                "id", 1,
                "company", "Google",
                "position", "Software Engineer"
            ),
            Map.of(
                "id", 2,
                "company", "Microsoft",
                "position", "Backend Developer"
            ),
            Map.of(
                "id", 3,
                "company", "Amazon",
                "position", "Data Scientist"
            ),
            Map.of(
                "id", 4,
                "company", "Facebook",
                "position", "Frontend Developer"
            )
        );
    }
    
}