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
@Table(name = "guide_feedback")
public class GuideFeedback {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id")
    private Document document;

    @Column(nullable = false)
    private boolean helpful;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected GuideFeedback() {
    }

    public GuideFeedback(UUID id, AppUser user, Document document, boolean helpful, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.document = document;
        this.helpful = helpful;
        this.createdAt = createdAt;
    }

    public void answer(boolean helpful) {
        this.helpful = helpful;
    }
}
