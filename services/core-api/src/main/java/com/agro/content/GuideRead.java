package com.agro.content;

import com.agro.auth.AppUser;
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
@Table(name = "guide_read")
public class GuideRead {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "summary_id")
    private Summary summary;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @Column(name = "read_at", nullable = false)
    private LocalDateTime readAt;

    protected GuideRead() {
    }

    public GuideRead(UUID id, Summary summary, AppUser user, LocalDateTime readAt) {
        this.id = id;
        this.summary = summary;
        this.user = user;
        this.readAt = readAt;
    }
}
