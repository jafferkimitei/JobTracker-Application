package com.jobtracker.jobtracker.exception;

public class JobNotFoundException extends RuntimeException {
    public JobNotFoundException(Long id) {
        super("Job application " + id + " was not found");
    }
}