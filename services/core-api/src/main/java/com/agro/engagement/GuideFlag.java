package com.agro.engagement;

import com.agro.auth.AppUser;
import com.agro.content.Document;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

/** A farmer's report that a guide is wrong. Reviewers resolve it in the portal. */
@Entity
@Table(name = "guide_flag")
public class GuideFlag {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id")
    private Document document;

    @Column(nullable = false, length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private FlagStatus status;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected GuideFlag() {
    }

    public GuideFlag(UUID id, AppUser user, Document document, String reason, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.document = document;
        this.reason = reason;
        this.status = FlagStatus.OPEN;
        this.createdAt = createdAt;
    }

    public void reword(String reason) {
        this.reason = reason;
    }
}
