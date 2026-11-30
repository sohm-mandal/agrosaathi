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
@Table(name = "saved_document")
public class SavedDocument {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id")
    private Document document;

    @Column(name = "saved_at", nullable = false)
    private LocalDateTime savedAt;

    protected SavedDocument() {
    }

    public SavedDocument(UUID id, AppUser user, Document document, LocalDateTime savedAt) {
        this.id = id;
        this.user = user;
        this.document = document;
        this.savedAt = savedAt;
    }
}
