package com.agro.content;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "summary")
public class Summary {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id")
    private Document document;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

    @Column(nullable = false, length = 256)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private PublishStatus status;

    @Version
    @Column(nullable = false)
    private int version;

    @Column(name = "ai_generated", nullable = false)
    private boolean aiGenerated;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "reviewed_by")
    private UUID reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "review_note", length = 1000)
    private String reviewNote;

    @Column(name = "published_by")
    private UUID publishedBy;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @Column(name = "published_by_name", length = 128)
    private String publishedByName;

    protected Summary() {
    }

    public Summary(UUID id, Document document, String languageCode, String title, PublishStatus status) {
        this.id = id;
        this.document = document;
        this.languageCode = languageCode;
        this.title = title;
        this.status = status;
    }

    public UUID getId() {
        return id;
    }

    public Document getDocument() {
        return document;
    }

    public String getLanguageCode() {
        return languageCode;
    }

    public String getTitle() {
        return title;
    }

    public PublishStatus getStatus() {
        return status;
    }

    public int getVersion() {
        return version;
    }

    public boolean isAiGenerated() {
        return aiGenerated;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public String getReviewNote() {
        return reviewNote;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public String getPublishedByName() {
        return publishedByName;
    }

    public void replaceDraft(String title, boolean aiGenerated, LocalDateTime now) {
        if (status == PublishStatus.PUBLISHED || status == PublishStatus.ARCHIVED) {
            throw new InvalidTransitionException();
        }
        this.title = title;
        this.status = PublishStatus.IN_REVIEW;
        this.aiGenerated = aiGenerated;
        this.updatedAt = now;
    }

    public void edit(String title, LocalDateTime now) {
        requireEditable();
        this.title = title;
        this.aiGenerated = false;
        this.updatedAt = now;
    }

    public void submit(LocalDateTime now) {
        if (status != PublishStatus.DRAFT) {
            throw new InvalidTransitionException();
        }
        this.status = PublishStatus.IN_REVIEW;
        this.updatedAt = now;
    }

    public void publish(UUID reviewerId, String reviewerName, LocalDateTime now) {
        if (status != PublishStatus.IN_REVIEW) {
            throw new InvalidTransitionException();
        }
        this.status = PublishStatus.PUBLISHED;
        this.publishedBy = reviewerId;
        this.publishedByName = reviewerName;
        this.publishedAt = now;
        this.reviewedBy = reviewerId;
        this.reviewedAt = now;
        this.updatedAt = now;
    }

    public void sendBack(UUID reviewerId, String note, LocalDateTime now) {
        if (status != PublishStatus.IN_REVIEW) {
            throw new InvalidTransitionException();
        }
        this.status = PublishStatus.DRAFT;
        this.reviewNote = note;
        this.reviewedBy = reviewerId;
        this.reviewedAt = now;
        this.updatedAt = now;
    }

    public void archive(LocalDateTime now) {
        if (status != PublishStatus.PUBLISHED) {
            throw new InvalidTransitionException();
        }
        this.status = PublishStatus.ARCHIVED;
        this.updatedAt = now;
    }

    public void requireCurrentVersion(int expected) {
        if (version != expected) {
            throw new StaleSummaryException();
        }
    }

    private void requireEditable() {
        if (status != PublishStatus.DRAFT && status != PublishStatus.IN_REVIEW) {
            throw new InvalidTransitionException();
        }
    }
}
