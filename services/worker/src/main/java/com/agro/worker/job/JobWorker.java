package com.agro.worker.job;

import com.agro.worker.store.DocumentStore;
import com.agro.worker.store.JobStore;
import com.agro.worker.store.SectionStore;
import com.agro.worker.store.StoredDocument;
import com.agro.worker.store.StoredJob;
import com.agro.worker.store.StoredSection;
import com.agro.worker.store.StoredSummary;
import com.agro.worker.store.StoredTitle;
import com.agro.worker.store.StoredVideo;
import com.agro.worker.store.StoredVideoJob;
import com.agro.worker.store.SummaryStore;
import com.agro.worker.store.TitleStore;
import com.agro.worker.store.VideoJobStore;
import com.agro.worker.store.VideoStore;
import com.agro.worker.summary.GeneratedSummary;
import com.agro.worker.summary.SummaryGenerator;
import com.agro.worker.video.PublishedVideo;
import com.agro.worker.video.VideoPublisher;
import jakarta.persistence.EntityManager;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobWorker {

    private final JobStore jobs;
    private final DocumentStore documents;
    private final SummaryStore summaries;
    private final SectionStore sections;
    private final VideoJobStore videoJobs;
    private final VideoStore videos;
    private final TitleStore titles;
    private final SummaryGenerator generator;
    private final VideoPublisher publisher;
    private final LocalFiles files;
    private final EntityManager entities;
    private final Clock clock;

    public JobWorker(
            JobStore jobs,
            DocumentStore documents,
            SummaryStore summaries,
            SectionStore sections,
            VideoJobStore videoJobs,
            VideoStore videos,
            TitleStore titles,
            SummaryGenerator generator,
            VideoPublisher publisher,
            LocalFiles files,
            EntityManager entities,
            Clock clock) {
        this.jobs = jobs;
        this.documents = documents;
        this.summaries = summaries;
        this.sections = sections;
        this.videoJobs = videoJobs;
        this.videos = videos;
        this.titles = titles;
        this.generator = generator;
        this.publisher = publisher;
        this.files = files;
        this.entities = entities;
        this.clock = clock;
    }

    @Transactional
    public void runOnce() {
        writeNextSummary();
        uploadNextVideo();
    }

    private void writeNextSummary() {
        List<StoredJob> ready = jobs.ready(LocalDateTime.now(clock));
        if (ready.isEmpty()) {
            return;
        }
        StoredJob job = ready.get(0);
        LocalDateTime now = LocalDateTime.now(clock);
        job.markRunning(now);
        StoredDocument document = documents.findById(job.getDocumentId()).orElse(null);
        if (document == null || document.getSourceFileKey() == null) {
            job.failNow("The source PDF is missing", now);
            return;
        }
        StoredSummary existing = summaries
                .findByDocumentIdAndLanguageCode(job.getDocumentId(), job.getLanguageCode())
                .orElse(null);
        if (existing != null && ("PUBLISHED".equals(existing.getStatus()) || "ARCHIVED".equals(existing.getStatus()))) {
            job.failNow("A published summary was not replaced", now);
            return;
        }
        try {
            GeneratedSummary generated = generator.generate(files.read(document.getSourceFileKey()), job.getLanguageCode());
            StoredSummary summary = existing == null
                    ? summaries.save(new StoredSummary(
                            UUID.randomUUID(), document.getId(), job.getLanguageCode(), generated.title(), now))
                    : existing;
            if (existing != null) {
                existing.applyDraft(generated.title(), now);
                sections.deleteBySummaryId(existing.getId());
                entities.flush();
            }
            int order = 0;
            for (GeneratedSummary.Section section : generated.sections()) {
                sections.save(new StoredSection(UUID.randomUUID(), summary.getId(), order, section.heading(), section.body()));
                order++;
            }
            job.markDone(now);
        } catch (RuntimeException exception) {
            job.markFailed(exception.getMessage(), now);
        }
    }

    private void uploadNextVideo() {
        List<StoredVideoJob> ready = videoJobs.ready(LocalDateTime.now(clock));
        if (ready.isEmpty()) {
            return;
        }
        StoredVideoJob job = ready.get(0);
        LocalDateTime now = LocalDateTime.now(clock);
        job.markRunning(now);
        StoredVideo video = videos.findById(job.getVideoId()).orElse(null);
        if (video == null || video.getFileKey() == null) {
            job.markFailed("The video file is missing", now);
            if (video != null) {
                video.markFailed("The video file is missing");
            }
            return;
        }
        video.markRunning();
        try {
            String title = video.getCode();
            String description = video.getExpertName();
            for (StoredTitle row : titles.findByVideoId(video.getId())) {
                title = row.getTitle();
                description = row.getDescription();
                if ("en".equals(row.getLanguageCode())) {
                    break;
                }
            }
            PublishedVideo uploaded = publisher.publish(title, description, files.read(video.getFileKey()));
            String key = video.getFileKey();
            video.markReady(uploaded.videoId(), uploaded.privacy());
            job.markDone(now);
            files.delete(key);
        } catch (RuntimeException exception) {
            job.markFailed(exception.getMessage(), now);
            if (job.getAttempts() >= 3) {
                video.markFailed(exception.getMessage());
            } else {
                video.markQueued();
            }
        }
    }
}
