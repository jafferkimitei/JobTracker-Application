package com.jobtracker.jobtracker.repository;

import com.jobtracker.jobtracker.entity.Job;
import com.jobtracker.jobtracker.entity.JobStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    long countByStatus(JobStatus status);
    List<Job> findTop5ByOrderByUpdatedAtDesc();
}