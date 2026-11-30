package com.agro.worker.job;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.agro.worker.WorkerApplication;
import com.agro.worker.store.DocumentStore;
import com.agro.worker.store.JobStore;
import com.agro.worker.store.SectionStore;
import com.agro.worker.store.StoredDocument;
import com.agro.worker.store.StoredJob;
import com.agro.worker.store.StoredSummary;
import com.agro.worker.store.StoredVideo;
import com.agro.worker.store.StoredVideoJob;
import com.agro.worker.store.SummaryStore;
import com.agro.worker.store.VideoJobStore;
import com.agro.worker.store.VideoStore;
import com.agro.worker.summary.GeminiSummaryGenerator;
import com.agro.worker.summary.GeneratedSummary;
import com.agro.worker.video.PublishedVideo;
import com.agro.worker.video.YouTubeVideoPublisher;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes = WorkerApplication.class)
@ActiveProfiles("test")
@Transactional
class JobWorkerTest {

    @Autowired
    private JobWorker worker;

    @Autowired
    private DocumentStore documents;

    @Autowired
    private JobStore jobs;

    @Autowired
    private SummaryStore summaries;

    @Autowired
    private SectionStore sections;

    @Autowired
    private VideoStore videos;

    @Autowired
    private VideoJobStore videoJobs;

    @Autowired
    private LocalFiles files;

    @MockitoBean
    private GeminiSummaryGenerator generator;

    @MockitoBean
    private YouTubeVideoPublisher publisher;

    @Test
    void writesAnInReviewSummaryAndDoesNotReplaceAPublishedOne() {
        UUID documentId = UUID.randomUUID();
        documents.save(new StoredDocument(documentId, "aphids", "Aphids", "guides/one.pdf", LocalDateTime.now()));
        files.write("guides/one.pdf", "%PDF-1.4".getBytes());
        jobs.save(new StoredJob(UUID.randomUUID(), documentId, "hi", LocalDateTime.now()));
        when(generator.generate(any(), any())).thenReturn(
                new GeneratedSummary("Aphids", List.of(new GeneratedSummary.Section("Look", "Check the leaves."))));

        worker.runOnce();

        StoredSummary summary = summaries.findByDocumentIdAndLanguageCode(documentId, "hi").orElseThrow();
        assertEquals("IN_REVIEW", summary.getStatus());
        assertEquals(1, sections.findAll().size());
        assertEquals("DONE", jobs.findAll().get(0).getStatus());

        summary.markPublished();
        jobs.save(new StoredJob(UUID.randomUUID(), documentId, "hi", LocalDateTime.now()));
        worker.runOnce();
        assertEquals("PUBLISHED", summaries.findByDocumentIdAndLanguageCode(documentId, "hi").orElseThrow().getStatus());
    }

    @Test
    void givesUpAfterThreeUploadFailures() {
        StoredVideoJob job = new StoredVideoJob(UUID.randomUUID(), UUID.randomUUID(), LocalDateTime.now());
        LocalDateTime now = LocalDateTime.now();
        job.markFailed("429", now);
        job.markFailed("429", now);
        job.markFailed("429", now);
        assertEquals("FAILED", job.getStatus());
    }

    @Test
    void retriesAVideoUploadAndThenGivesUp() {
        UUID videoId = UUID.randomUUID();
        videos.save(new StoredVideo(videoId, "sowing", "Dr. Meena", "videos/one.mp4", LocalDateTime.now()));
        files.write("videos/one.mp4", new byte[] {1, 2, 3});
        videoJobs.save(new StoredVideoJob(UUID.randomUUID(), videoId, LocalDateTime.now()));
        when(publisher.publish(any(), any(), any())).thenThrow(new IllegalStateException("YouTube returned 429"));

        worker.runOnce();
        assertEquals("QUEUED", videoJobs.findAll().get(0).getStatus());
        assertEquals(1, videoJobs.findAll().get(0).getAttempts());
        assertEquals("QUEUED", videos.findById(videoId).orElseThrow().getUploadStatus());
    }

    @Test
    void storesTheYouTubeIdWhenTheUploadSucceeds() {
        UUID videoId = UUID.randomUUID();
        videos.save(new StoredVideo(videoId, "sowing", "Dr. Meena", "videos/two.mp4", LocalDateTime.now()));
        files.write("videos/two.mp4", new byte[] {1, 2, 3});
        videoJobs.save(new StoredVideoJob(UUID.randomUUID(), videoId, LocalDateTime.now()));
        when(publisher.publish(any(), any(), any())).thenReturn(new PublishedVideo("dQw4w9WgXcQ", "unlisted"));

        worker.runOnce();

        StoredVideo video = videos.findById(videoId).orElseThrow();
        assertEquals("READY", video.getUploadStatus());
        assertEquals("dQw4w9WgXcQ", video.getYoutubeVideoId());
        assertEquals("DONE", videoJobs.findAll().get(0).getStatus());
    }
}
