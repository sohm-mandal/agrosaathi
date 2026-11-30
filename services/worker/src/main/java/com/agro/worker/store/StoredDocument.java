package com.agro.worker.store;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "document")
public class StoredDocument {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "source_title", length = 256)
    private String sourceTitle;

    @Column(name = "source_file_key", length = 128)
    private String sourceFileKey;

    protected StoredDocument() {
    }

    public StoredDocument(UUID id, String code, String sourceTitle, String sourceFileKey, LocalDateTime createdAt) {
        this.id = id;
        this.code = code;
        this.sourceTitle = sourceTitle;
        this.sourceFileKey = sourceFileKey;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public String getSourceTitle() {
        return sourceTitle;
    }

    public String getSourceFileKey() {
        return sourceFileKey;
    }
}
