package com.jobtracker.jobtracker.config;

import com.jobtracker.jobtracker.entity.*;
import com.jobtracker.jobtracker.repository.JobRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Configuration
public class DemoDataConfig {
    @Bean
    CommandLineRunner seedDemoJobs(JobRepository repository,
                                   @Value("${app.demo-data.enabled:false}") boolean enabled) {
        return args -> {
            if (!enabled || repository.count() > 0) return;
            repository.saveAll(List.of(
                    job("Linear", "Senior Product Engineer", JobStatus.INTERVIEW, "San Francisco, CA", WorkMode.REMOTE, 165000, 205000, 8),
                    job("Vercel", "Frontend Engineer", JobStatus.SCREENING, "Remote", WorkMode.REMOTE, 145000, 190000, 5),
                    job("Stripe", "Software Engineer, Growth", JobStatus.APPLIED, "New York, NY", WorkMode.HYBRID, 170000, 215000, 3),
                    job("Notion", "Product Engineer", JobStatus.SAVED, "San Francisco, CA", WorkMode.HYBRID, 160000, 210000, 1),
                    job("Figma", "Full Stack Engineer", JobStatus.OFFER, "Remote, US", WorkMode.REMOTE, 180000, 225000, 14),
                    job("Airbnb", "Backend Engineer", JobStatus.REJECTED, "Seattle, WA", WorkMode.ON_SITE, 155000, 200000, 21),
                    job("Shopify", "Staff Developer", JobStatus.SAVED, "Remote", WorkMode.REMOTE, 175000, 230000, 0)
            ));
        };
    }

    private Job job(String company, String position, JobStatus status, String location,
                    WorkMode mode, int salaryMin, int salaryMax, int daysAgo) {
        Job job = new Job();
        job.setCompany(company);
        job.setPosition(position);
        job.setStatus(status);
        job.setLocation(location);
        job.setWorkMode(mode);
        job.setEmploymentType(EmploymentType.FULL_TIME);
        job.setSalaryMin(BigDecimal.valueOf(salaryMin));
        job.setSalaryMax(BigDecimal.valueOf(salaryMax));
        job.setCurrency("USD");
        job.setApplicationDate(status == JobStatus.SAVED ? null : LocalDate.now().minusDays(daysAgo));
        job.setDeadline(LocalDate.now().plusDays(14 + daysAgo));
        job.setJobUrl("https://example.com/jobs/" + company.toLowerCase());
        job.setNotes("Great product team and strong alignment with my experience. Follow up with the hiring team this week.");
        return job;
    }
}