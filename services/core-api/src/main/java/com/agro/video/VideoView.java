package com.agro.video;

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
@Table(name = "video_view")
public class VideoView {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "video_id")
    private Video video;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @Column(name = "viewed_at", nullable = false)
    private LocalDateTime viewedAt;

    protected VideoView() {
    }

    public VideoView(UUID id, Video video, AppUser user, LocalDateTime viewedAt) {
        this.id = id;
        this.video = video;
        this.user = user;
        this.viewedAt = viewedAt;
    }
}
