package com.jobtracker.jobtracker.controller;

import com.jobtracker.jobtracker.entity.EmploymentType;
import com.jobtracker.jobtracker.entity.Job;
import com.jobtracker.jobtracker.entity.JobStatus;
import com.jobtracker.jobtracker.entity.WorkMode;
import com.jobtracker.jobtracker.repository.JobRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobControllerIntegrationTest {
    @Autowired MockMvc mockMvc;
    @Autowired JobRepository repository;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
        repository.save(job("Linear", "Product Engineer", JobStatus.INTERVIEW));
        repository.save(job("Vercel", "Frontend Engineer", JobStatus.SAVED));
    }

    @Test
    void filtersJobsBySearchAndStatus() throws Exception {
        mockMvc.perform(get("/api/jobs").param("query", "linear").param("status", "INTERVIEW"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].company").value("Linear"));
    }

    @Test
    void validatesNewJobs() throws Exception {
        mockMvc.perform(post("/api/jobs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"company":"","position":"","status":"SAVED"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.company").exists())
                .andExpect(jsonPath("$.fieldErrors.position").exists());
    }

    @Test
    void updatesPipelineStatusAndReturnsStats() throws Exception {
        Long id = repository.findAll().stream()
                .filter(job -> job.getCompany().equals("Vercel"))
                .findFirst().orElseThrow().getId();

        mockMvc.perform(patch("/api/jobs/{id}/status", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"OFFER\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OFFER"));

        mockMvc.perform(get("/api/jobs/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApplications").value(2))
                .andExpect(jsonPath("$.offers").value(1));
    }

    private Job job(String company, String position, JobStatus status) {
        Job job = new Job();
        job.setCompany(company);
        job.setPosition(position);
        job.setStatus(status);
        job.setLocation("Remote");
        job.setWorkMode(WorkMode.REMOTE);
        job.setEmploymentType(EmploymentType.FULL_TIME);
        return job;
    }
}