package com.agro.video;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "video")
public class Video {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(name = "expert_name", nullable = false, length = 128)
    private String expertName;

    @Column(name = "youtube_video_id", length = 16)
    private String youtubeVideoId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private VideoSource source;

    @Enumerated(EnumType.STRING)
    @Column(name = "upload_status", nullable = false, length = 16)
    private UploadStatus uploadStatus;

    @Column(name = "youtube_privacy", length = 16)
    private String youtubePrivacy;

    @Column(name = "last_error", length = 1000)
    private String lastError;

    @Column(name = "file_key", length = 128)
    private String fileKey;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private VideoStatus status;

    @Column(name = "linked_document_id")
    private UUID linkedDocumentId;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "published_by")
    private UUID publishedBy;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @Column(name = "published_by_name", length = 128)
    private String publishedByName;

    protected Video() {
    }

    public Video(
            UUID id,
            String code,
            String expertName,
            VideoSource source,
            UploadStatus uploadStatus,
            UUID createdBy,
            LocalDateTime createdAt) {
        this.id = id;
        this.code = code;
        this.expertName = expertName;
        this.source = source;
        this.uploadStatus = uploadStatus;
        this.status = VideoStatus.DRAFT;
        this.createdBy = createdBy;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getExpertName() {
        return expertName;
    }

    public String getYoutubeVideoId() {
        return youtubeVideoId;
    }

    public VideoSource getSource() {
        return source;
    }

    public UploadStatus getUploadStatus() {
        return uploadStatus;
    }

    public String getYoutubePrivacy() {
        return youtubePrivacy;
    }

    public String getLastError() {
        return lastError;
    }

    public String getFileKey() {
        return fileKey;
    }

    public VideoStatus getStatus() {
        return status;
    }

    public UUID getLinkedDocumentId() {
        return linkedDocumentId;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public String getPublishedByName() {
        return publishedByName;
    }

    public void attachLink(String youtubeVideoId, String privacy) {
        this.youtubeVideoId = youtubeVideoId;
        this.youtubePrivacy = privacy;
        this.uploadStatus = UploadStatus.READY;
        this.lastError = null;
    }

    public void attachFile(String fileKey) {
        this.fileKey = fileKey;
        this.uploadStatus = UploadStatus.QUEUED;
        this.youtubeVideoId = null;
        this.youtubePrivacy = null;
        this.lastError = null;
    }

    public void editDetails(String expertName, UUID linkedDocumentId) {
        if (status == VideoStatus.ARCHIVED) {
            throw new com.agro.content.InvalidTransitionException();
        }
        this.expertName = expertName;
        this.linkedDocumentId = linkedDocumentId;
    }

    public void publish(UUID reviewerId, String reviewerName, LocalDateTime now) {
        if (status != VideoStatus.DRAFT || uploadStatus != UploadStatus.READY || youtubeVideoId == null) {
            throw new com.agro.content.InvalidTransitionException();
        }
        if ("private".equals(youtubePrivacy)) {
            throw new com.agro.content.InvalidTransitionException();
        }
        this.status = VideoStatus.PUBLISHED;
        this.publishedBy = reviewerId;
        this.publishedByName = reviewerName;
        this.publishedAt = now;
    }

    public void archive() {
        if (status != VideoStatus.PUBLISHED) {
            throw new com.agro.content.InvalidTransitionException();
        }
        this.status = VideoStatus.ARCHIVED;
    }

    public void queueRetry() {
        if (uploadStatus != UploadStatus.FAILED || fileKey == null) {
            throw new com.agro.content.InvalidTransitionException();
        }
        this.uploadStatus = UploadStatus.QUEUED;
        this.lastError = null;
    }
}
