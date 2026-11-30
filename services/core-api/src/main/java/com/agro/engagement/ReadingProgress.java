package com.agro.engagement;

import com.agro.auth.AppUser;
import com.agro.content.Document;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "reading_progress")
public class ReadingProgress {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id")
    private Document document;

    @Column(name = "last_section", nullable = false)
    private int lastSection;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected ReadingProgress() {
    }

    public ReadingProgress(UUID id, AppUser user, Document document, int lastSection, LocalDateTime updatedAt) {
        this.id = id;
        this.user = user;
        this.document = document;
        this.lastSection = lastSection;
        this.updatedAt = updatedAt;
    }

    public void moveTo(int section, LocalDateTime now) {
        this.lastSection = section;
        this.updatedAt = now;
    }
}
