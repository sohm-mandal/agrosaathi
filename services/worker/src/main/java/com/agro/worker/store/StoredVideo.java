package com.agro.worker.store;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "video")
public class StoredVideo {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(name = "expert_name", nullable = false, length = 128)
    private String expertName;

    @Column(name = "youtube_video_id", length = 16)
    private String youtubeVideoId;

    @Column(nullable = false, length = 16)
    private String source;

    @Column(name = "upload_status", nullable = false, length = 16)
    private String uploadStatus;

    @Column(name = "youtube_privacy", length = 16)
    private String youtubePrivacy;

    @Column(name = "last_error", length = 1000)
    private String lastError;

    @Column(name = "file_key", length = 128)
    private String fileKey;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected StoredVideo() {
    }

    public StoredVideo(UUID id, String code, String expertName, String fileKey, LocalDateTime createdAt) {
        this.id = id;
        this.code = code;
        this.expertName = expertName;
        this.source = "UPLOAD";
        this.uploadStatus = "QUEUED";
        this.fileKey = fileKey;
        this.status = "DRAFT";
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

    public String getFileKey() {
        return fileKey;
    }

    public String getUploadStatus() {
        return uploadStatus;
    }

    public String getYoutubeVideoId() {
        return youtubeVideoId;
    }

    public void markRunning() {
        this.uploadStatus = "RUNNING";
    }

    public void markReady(String youtubeVideoId, String privacy) {
        this.youtubeVideoId = youtubeVideoId;
        this.youtubePrivacy = privacy;
        this.uploadStatus = "READY";
        this.lastError = null;
        this.fileKey = null;
    }

    public void markFailed(String message) {
        this.uploadStatus = "FAILED";
        this.lastError = message == null ? "Upload failed" : message.substring(0, Math.min(message.length(), 1000));
    }

    public void markQueued() {
        this.uploadStatus = "QUEUED";
    }
}
