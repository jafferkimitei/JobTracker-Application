package com.jobtracker.jobtracker.dto;

import com.jobtracker.jobtracker.entity.JobStatus;
import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(@NotNull JobStatus status) {}