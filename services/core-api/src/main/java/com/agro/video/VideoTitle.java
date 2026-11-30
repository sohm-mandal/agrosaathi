package com.agro.video;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "video_title")
public class VideoTitle {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "video_id")
    private Video video;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

    @Column(nullable = false, length = 256)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    protected VideoTitle() {
    }

    public VideoTitle(UUID id, Video video, String languageCode, String title, String description) {
        this.id = id;
        this.video = video;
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
