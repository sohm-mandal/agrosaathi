package com.agro.content;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record GuideResponse(
        UUID id,
        String code,
        String title,
        List<GuideSectionResponse> sections,
        String publishedBy,
        LocalDateTime publishedAt,
        boolean aiGenerated) {
}
