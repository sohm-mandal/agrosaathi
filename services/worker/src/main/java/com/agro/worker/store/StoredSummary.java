package com.agro.worker.store;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "summary")
public class StoredSummary {

    @Id
    private UUID id;

    @Column(name = "document_id", nullable = false)
    private UUID documentId;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

    @Column(nullable = false, length = 256)
    private String title;

    @Column(nullable = false, length = 32)
    private String status;

    @Version
    @Column(nullable = false)
    private int version;

    @Column(name = "ai_generated", nullable = false)
    private boolean aiGenerated;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    protected StoredSummary() {
    }

    public StoredSummary(UUID id, UUID documentId, String languageCode, String title, LocalDateTime updatedAt) {
        this.id = id;
        this.documentId = documentId;
        this.languageCode = languageCode;
        this.title = title;
        this.status = "IN_REVIEW";
        this.aiGenerated = true;
        this.updatedAt = updatedAt;
    }

    public UUID getId() {
        return id;
    }

    public String getStatus() {
        return status;
    }

    public void markPublished() {
        this.status = "PUBLISHED";
    }

    public void applyDraft(String title, LocalDateTime updatedAt) {
        this.title = title;
        this.status = "IN_REVIEW";
        this.aiGenerated = true;
        this.updatedAt = updatedAt;
    }
}
