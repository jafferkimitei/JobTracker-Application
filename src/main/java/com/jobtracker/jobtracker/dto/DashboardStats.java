package com.jobtracker.jobtracker.dto;

import com.jobtracker.jobtracker.entity.JobStatus;

import java.util.List;
import java.util.Map;

public record DashboardStats(
        long totalApplications,
        long activeApplications,
        long interviews,
        long offers,
        double interviewRate,
        Map<JobStatus, Long> byStatus,
        List<JobResponse> recentApplications
) {}