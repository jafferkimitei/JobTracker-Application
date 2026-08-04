package com.jobtracker.jobtracker.dto;

import com.jobtracker.jobtracker.entity.EmploymentType;
import com.jobtracker.jobtracker.entity.Job;
import com.jobtracker.jobtracker.entity.JobStatus;
import com.jobtracker.jobtracker.entity.WorkMode;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record JobResponse(
        Long id, String company, String position, JobStatus status, String location,
        WorkMode workMode, EmploymentType employmentType, BigDecimal salaryMin,
        BigDecimal salaryMax, String currency, LocalDate applicationDate,
        LocalDate deadline, String jobUrl, String contactName, String contactEmail,
        String notes, Instant createdAt, Instant updatedAt
) {
    public static JobResponse from(Job job) {
        return new JobResponse(
                job.getId(), job.getCompany(), job.getPosition(), job.getStatus(),
                job.getLocation(), job.getWorkMode(), job.getEmploymentType(),
                job.getSalaryMin(), job.getSalaryMax(), job.getCurrency(),
                job.getApplicationDate(), job.getDeadline(), job.getJobUrl(),
                job.getContactName(), job.getContactEmail(), job.getNotes(),
                job.getCreatedAt(), job.getUpdatedAt()
        );
    }
}