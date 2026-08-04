package com.jobtracker.jobtracker.service;

import com.jobtracker.jobtracker.dto.DashboardStats;
import com.jobtracker.jobtracker.dto.JobRequest;
import com.jobtracker.jobtracker.dto.JobResponse;
import com.jobtracker.jobtracker.entity.Job;
import com.jobtracker.jobtracker.entity.JobStatus;
import com.jobtracker.jobtracker.entity.WorkMode;
import com.jobtracker.jobtracker.exception.JobNotFoundException;
import com.jobtracker.jobtracker.repository.JobRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class JobService {
    private final JobRepository repository;

    public JobService(JobRepository repository) { this.repository = repository; }

    public List<JobResponse> getAllJobs(String query, JobStatus status, WorkMode workMode, String sort) {
        Sort sorting = switch (sort == null ? "updatedAt,desc" : sort) {
            case "company,asc" -> Sort.by(Sort.Direction.ASC, "company");
            case "applicationDate,desc" -> Sort.by(Sort.Direction.DESC, "applicationDate");
            case "salaryMax,desc" -> Sort.by(Sort.Direction.DESC, "salaryMax");
            default -> Sort.by(Sort.Direction.DESC, "updatedAt");
        };
        String normalizedQuery = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return repository.findAll(sorting).stream()
                .filter(job -> status == null || job.getStatus() == status)
                .filter(job -> workMode == null || job.getWorkMode() == workMode)
                .filter(job -> normalizedQuery.isBlank()
                        || contains(job.getCompany(), normalizedQuery)
                        || contains(job.getPosition(), normalizedQuery)
                        || contains(job.getLocation(), normalizedQuery))
                .map(JobResponse::from)
                .toList();
    }

    public JobResponse getJobById(Long id) { return JobResponse.from(findJob(id)); }

    @Transactional
    public JobResponse createJob(JobRequest request) {
        Job job = new Job();
        apply(job, request);
        return JobResponse.from(repository.save(job));
    }

    @Transactional
    public JobResponse updateJob(Long id, JobRequest request) {
        Job job = findJob(id);
        apply(job, request);
        return JobResponse.from(repository.save(job));
    }

    @Transactional
    public JobResponse updateStatus(Long id, JobStatus status) {
        Job job = findJob(id);
        job.setStatus(status);
        if (status == JobStatus.APPLIED && job.getApplicationDate() == null) {
            job.setApplicationDate(LocalDate.now());
        }
        return JobResponse.from(repository.save(job));
    }

    @Transactional
    public void deleteJob(Long id) { repository.delete(findJob(id)); }

    public DashboardStats getDashboardStats() {
        Map<JobStatus, Long> byStatus = new EnumMap<>(JobStatus.class);
        Arrays.stream(JobStatus.values()).forEach(status -> byStatus.put(status, repository.countByStatus(status)));
        long total = repository.count();
        long interviews = byStatus.get(JobStatus.INTERVIEW);
        long offers = byStatus.get(JobStatus.OFFER);
        long appliedOrLater = total - byStatus.get(JobStatus.SAVED);
        double interviewRate = appliedOrLater == 0 ? 0
                : Math.round((interviews + offers) * 1000.0 / appliedOrLater) / 10.0;
        List<JobResponse> recent = repository.findTop5ByOrderByUpdatedAtDesc().stream()
                .map(JobResponse::from).toList();
        return new DashboardStats(total, total - byStatus.get(JobStatus.REJECTED), interviews,
                offers, interviewRate, byStatus, recent);
    }

    private Job findJob(Long id) {
        return repository.findById(id).orElseThrow(() -> new JobNotFoundException(id));
    }

    private void apply(Job job, JobRequest request) {
        validateSalary(request.salaryMin(), request.salaryMax());
        job.setCompany(request.company().trim());
        job.setPosition(request.position().trim());
        job.setStatus(request.status() == null ? JobStatus.SAVED : request.status());
        job.setLocation(blankToNull(request.location()));
        job.setWorkMode(request.workMode() == null ? WorkMode.REMOTE : request.workMode());
        job.setEmploymentType(request.employmentType());
        job.setSalaryMin(request.salaryMin());
        job.setSalaryMax(request.salaryMax());
        job.setCurrency(request.currency() == null ? "USD" : request.currency().toUpperCase(Locale.ROOT));
        job.setApplicationDate(request.applicationDate());
        job.setDeadline(request.deadline());
        job.setJobUrl(blankToNull(request.jobUrl()));
        job.setContactName(blankToNull(request.contactName()));
        job.setContactEmail(blankToNull(request.contactEmail()));
        job.setNotes(blankToNull(request.notes()));
    }

    private void validateSalary(BigDecimal min, BigDecimal max) {
        if (min != null && max != null && min.compareTo(max) > 0) {
            throw new IllegalArgumentException("Minimum salary cannot be greater than maximum salary");
        }
    }

    private boolean contains(String value, String query) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(query);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}