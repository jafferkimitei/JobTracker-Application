package com.jobtracker.jobtracker.service;

import com.jobtracker.jobtracker.entity.Job;
import com.jobtracker.jobtracker.repository.JobRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class JobService {

    private final JobRepository repository;

    public JobService(JobRepository repository) {
        this.repository = repository;
    }

    public List<Job> getAllJobs() {
        return repository.findAll();
    }

    public Optional<Job> getJobById(Long id) {
        return repository.findById(id);
    }

    public Job saveJob(Job job) {
        return repository.save(job);
    }

    public List<Job> saveJobs(List<Job> jobs) {
        return repository.saveAll(jobs);
    }

    public void deleteJob(Long id) {
        repository.deleteById(id);
    }
}