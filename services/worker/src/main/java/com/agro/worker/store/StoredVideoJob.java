package com.agro.worker.store;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "video_upload_job")
public class StoredVideoJob {

    @Id
    private UUID id;

    @Column(name = "video_id", nullable = false)
    private UUID videoId;

    @Column(nullable = false, length = 16)
    private String status;

    @Column(nullable = false)
    private int attempts;

    @Column(name = "last_error", length = 1000)
    private String lastError;

    @Column(name = "next_attempt_at")
    private LocalDateTime nextAttemptAt;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected StoredVideoJob() {
    }

    public StoredVideoJob(UUID id, UUID videoId, LocalDateTime now) {
        this.id = id;
        this.videoId = videoId;
        this.status = "QUEUED";
        this.createdAt = now;
        this.updatedAt = now;
    }

    public UUID getId() {
        return id;
    }

    public UUID getVideoId() {
        return videoId;
    }

    public String getStatus() {
        return status;
    }

    public int getAttempts() {
        return attempts;
    }

    public void markRunning(LocalDateTime now) {
        this.status = "RUNNING";
        this.updatedAt = now;
    }

    public void markDone(LocalDateTime now) {
        this.status = "DONE";
        this.lastError = null;
        this.updatedAt = now;
    }

    public void markFailed(String message, LocalDateTime now) {
        this.attempts++;
        this.lastError = message == null ? "Upload failed" : message.substring(0, Math.min(message.length(), 1000));
        this.updatedAt = now;
        if (this.attempts >= 3) {
            this.status = "FAILED";
        } else {
            this.status = "QUEUED";
            this.nextAttemptAt = now.plusSeconds(30L * attempts);
        }
    }
}
