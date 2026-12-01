package com.agro.content;

import java.util.List;
import java.util.UUID;

public record DocumentSummaryResponse(
        UUID id, String code, String title, String topic, String regionCode, String district, List<UUID> cropIds) {

    /** Used by list queries. Crop ids are filled in afterwards, because a constructor query cannot collect them. */
    public DocumentSummaryResponse(
            UUID id, String code, String title, String topic, String regionCode, String district) {
        this(id, code, title, topic, regionCode, district, List.of());
    }

    public DocumentSummaryResponse withCrops(List<UUID> cropIds) {
        return new DocumentSummaryResponse(id, code, title, topic, regionCode, district, cropIds);
    }
}
