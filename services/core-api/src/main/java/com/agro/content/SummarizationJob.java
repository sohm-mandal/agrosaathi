package com.agro.content;

import com.agro.shared.JobStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "summarization_job")
public class SummarizationJob {

    @Id
    private UUID id;

    @Column(name = "document_id", nullable = false)
    private UUID documentId;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private JobStatus status;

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

    protected SummarizationJob() {
    }

    public SummarizationJob(UUID id, UUID documentId, String languageCode, LocalDateTime now) {
        this.id = id;
        this.documentId = documentId;
        this.languageCode = languageCode;
        this.status = JobStatus.QUEUED;
        this.attempts = 0;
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

    public JobStatus getStatus() {
        return status;
    }

    public int getAttempts() {
        return attempts;
    }

    public String getLastError() {
        return lastError;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void queueAgain(LocalDateTime now) {
        this.status = JobStatus.QUEUED;
        this.lastError = null;
        this.nextAttemptAt = null;
        this.updatedAt = now;
    }
}
