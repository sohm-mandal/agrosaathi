package com.agro.content;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "document")
public class Document {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    /** seeds, fertilizer, pests, machines, or general. General guides are not inside a topic tile. */
    @Column(nullable = false, length = 16)
    private String topic = "general";

    /** Set only when the advice is true in this state alone. */
    @Column(name = "region_code", length = 32)
    private String regionCode;

    /** Set only when the advice is true in this district alone. Always inside regionCode. */
    @Column(length = 64)
    private String district;

    @Column(name = "source_title", length = 256)
    private String sourceTitle;

    @Column(name = "source_url", length = 1024)
    private String sourceUrl;

    @Column(name = "source_file_key", length = 128)
    private String sourceFileKey;

    @Column(name = "source_file_size")
    private Long sourceFileSize;

    @Column(name = "created_by")
    private UUID createdBy;

    protected Document() {
    }

    public Document(UUID id, String code, LocalDateTime createdAt) {
        this.id = id;
        this.code = code;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getCode() {
        return code;
    }

    public String getTopic() {
        return topic;
    }

    public String getRegionCode() {
        return regionCode;
    }

    public String getDistrict() {
        return district;
    }

    public void placeAt(GuideTopic topic, String regionCode, String district) {
        this.topic = topic.code();
        this.regionCode = regionCode;
        this.district = district;
    }

    public String getSourceTitle() {
        return sourceTitle;
    }

    public String getSourceUrl() {
        return sourceUrl;
    }

    public String getSourceFileKey() {
        return sourceFileKey;
    }

    public Long getSourceFileSize() {
        return sourceFileSize;
    }

    public void attachSource(String sourceTitle, String sourceUrl, String fileKey, long size, UUID createdBy) {
        this.sourceTitle = sourceTitle;
        this.sourceUrl = sourceUrl;
        this.sourceFileKey = fileKey;
        this.sourceFileSize = size;
        this.createdBy = createdBy;
    }
}
