package com.agro.worker.store;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "video_title")
public class StoredTitle {

    @Id
    private UUID id;

    @Column(name = "video_id", nullable = false)
    private UUID videoId;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

    @Column(nullable = false, length = 256)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    protected StoredTitle() {
    }

    public StoredTitle(UUID id, UUID videoId, String languageCode, String title, String description) {
        this.id = id;
        this.videoId = videoId;
        this.languageCode = languageCode;
        this.title = title;
        this.description = description;
    }

    public String getLanguageCode() {
        return languageCode;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }
}
