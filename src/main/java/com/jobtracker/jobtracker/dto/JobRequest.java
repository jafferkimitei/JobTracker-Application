package com.jobtracker.jobtracker.dto;

import com.jobtracker.jobtracker.entity.EmploymentType;
import com.jobtracker.jobtracker.entity.JobStatus;
import com.jobtracker.jobtracker.entity.WorkMode;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record JobRequest(
        @NotBlank @Size(max = 120) String company,
        @NotBlank @Size(max = 160) String position,
        JobStatus status,
        @Size(max = 160) String location,
        WorkMode workMode,
        EmploymentType employmentType,
        @PositiveOrZero BigDecimal salaryMin,
        @PositiveOrZero BigDecimal salaryMax,
        @Size(min = 3, max = 3) String currency,
        LocalDate applicationDate,
        LocalDate deadline,
        @Size(max = 1000) String jobUrl,
        @Size(max = 120) String contactName,
        @Email @Size(max = 200) String contactEmail,
        @Size(max = 5000) String notes
) {}