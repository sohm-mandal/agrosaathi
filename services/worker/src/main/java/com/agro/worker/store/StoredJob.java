package com.agro.worker.store;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "summarization_job")
public class StoredJob {

    @Id
    private UUID id;

    @Column(name = "document_id", nullable = false)
    private UUID documentId;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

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

    protected StoredJob() {
    }

    public StoredJob(UUID id, UUID documentId, String languageCode, LocalDateTime now) {
        this.id = id;
        this.documentId = documentId;
        this.languageCode = languageCode;
        this.status = "QUEUED";
        this.createdAt = now;
        this.updatedAt = now;
    }

    public UUID getId() {
        return id;
    }

    public UUID getDocumentId() {
        return documentId;
    }

    public String getLanguageCode() {
        return languageCode;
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
        this.lastError = clip(message);
        this.updatedAt = now;
        if (this.attempts >= 3) {
            this.status = "FAILED";
            this.nextAttemptAt = null;
        } else {
            this.status = "QUEUED";
            this.nextAttemptAt = now.plusSeconds(30L * attempts);
        }
    }

    public void failNow(String message, LocalDateTime now) {
        this.status = "FAILED";
        this.lastError = clip(message);
        this.nextAttemptAt = null;
        this.updatedAt = now;
    }

    private static String clip(String message) {
        String value = message == null ? "The summary could not be written" : message;
        return value.length() > 1000 ? value.substring(0, 1000) : value;
    }
}
