package com.agro.content;

import com.agro.auth.AppUser;
import com.agro.auth.AuthService;
import com.agro.shared.language.LanguageGuard;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DocumentService {

    private final LanguageGuard languages;
    private final SummaryRepository summaries;
    private final SummarySectionRepository sections;
    private final GuideReadRepository reads;
    private final DocumentCropRepository crops;
    private final AuthService auth;
    private final Clock clock;

    public DocumentService(
            LanguageGuard languages,
            SummaryRepository summaries,
            SummarySectionRepository sections,
            GuideReadRepository reads,
            DocumentCropRepository crops,
            AuthService auth,
            Clock clock) {
        this.languages = languages;
        this.summaries = summaries;
        this.sections = sections;
        this.reads = reads;
        this.crops = crops;
        this.auth = auth;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<DocumentSummaryResponse> listPublished(String languageCode) {
        String language = languages.requireKnown(languageCode);
        Map<UUID, List<UUID>> cropsByDocument = cropsByDocument();
        return summaries.findPublished(language).stream()
                .map(row -> row.withCrops(cropsByDocument.getOrDefault(row.id(), List.of())))
                .toList();
    }

    private Map<UUID, List<UUID>> cropsByDocument() {
        Map<UUID, List<UUID>> grouped = new HashMap<>();
        for (DocumentCrop link : crops.findAll()) {
            grouped.computeIfAbsent(link.getDocumentId(), ignored -> new ArrayList<>()).add(link.getCropId());
        }
        return grouped;
    }

    /** Only a published summary in the requested language is returned; anything else is not found. */
    @Transactional(readOnly = true)
    public GuideResponse getPublishedGuide(UUID documentId, String languageCode) {
        String language = languages.requireKnown(languageCode);
        Summary summary = summaries
                .findByDocumentIdAndLanguageCodeAndStatus(documentId, language, PublishStatus.PUBLISHED)
                .orElseThrow(GuideNotFoundException::new);
        List<GuideSectionResponse> body = sections.findBySummaryIdOrderBySortOrder(summary.getId()).stream()
                .map(section -> new GuideSectionResponse(section.getHeading(), section.getBody()))
                .toList();
        return new GuideResponse(
                documentId,
                summary.getDocument().getCode(),
                summary.getTitle(),
                body,
                summary.getPublishedByName(),
                summary.getPublishedAt(),
                summary.isAiGenerated());
    }

    @Transactional
    public void recordRead(UUID documentId, String languageCode, String authorization) {
        String language = languages.requireKnown(languageCode);
        Summary summary = summaries
                .findByDocumentIdAndLanguageCodeAndStatus(documentId, language, PublishStatus.PUBLISHED)
                .orElseThrow(GuideNotFoundException::new);
        AppUser reader = auth.optionalUser(authorization);
        reads.save(new GuideRead(UUID.randomUUID(), summary, reader, LocalDateTime.now(clock)));
    }
}
