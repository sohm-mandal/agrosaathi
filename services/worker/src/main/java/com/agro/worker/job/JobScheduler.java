package com.agro.worker.job;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "agro.jobs.enabled", havingValue = "true", matchIfMissing = true)
public class JobScheduler {

    private final JobWorker worker;

    public JobScheduler(JobWorker worker) {
        this.worker = worker;
    }

    @Scheduled(fixedDelayString = "${agro.jobs.poll-ms:5000}")
    public void poll() {
        worker.runOnce();
    }
}
