package com.agro.video;

import java.time.LocalDateTime;
import java.util.UUID;

public record VideoCard(
        UUID id,
        String code,
        String title,
        String description,
        String expertName,
        String youtubeVideoId,
        String publishedBy,
        LocalDateTime publishedAt) {
}
