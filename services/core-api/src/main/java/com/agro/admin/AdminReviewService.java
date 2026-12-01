package com.agro.admin;

import com.agro.content.PublishStatus;
import com.agro.content.Summary;
import com.agro.content.SummaryRepository;
import com.agro.content.SummarySection;
import com.agro.content.SummarySectionRepository;
import com.agro.shared.api.InvalidRequestException;
import jakarta.persistence.EntityManager;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminReviewService {

    private final SummaryRepository summaries;
    private final SummarySectionRepository sections;
    private final EntityManager entities;
    private final Clock clock;

    public AdminReviewService(
            SummaryRepository summaries,
            SummarySectionRepository sections,
            EntityManager entities,
            Clock clock) {
        this.summaries = summaries;
        this.sections = sections;
        this.entities = entities;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.SummaryItem> list(String rawStatus, String rawLanguage) {
        PublishStatus status = parseStatus(rawStatus);
        String language = rawLanguage == null || rawLanguage.isBlank() ? null : rawLanguage.trim().toLowerCase();
        List<Summary> rows;
        if (status != null && language != null) {
            rows = summaries.findByStatusAndLanguageCodeOrderByTitleAsc(status, language);
        } else if (status != null) {
            rows = summaries.findByStatusOrderByTitleAsc(status);
        } else if (language != null) {
            rows = summaries.findByLanguageCodeOrderByTitleAsc(language);
        } else {
            rows = summaries.findAllByOrderByTitleAsc();
        }
        return rows.stream().map(this::toItem).toList();
    }

    @Transactional(readOnly = true)
    public AdminResponses.SummaryBlock get(UUID id) {
        return toBlock(load(id));
    }

    @Transactional
    public int edit(UUID id, int version, String rawTitle, List<AdminResponses.SectionText> body) {
        Summary summary = load(id);
        summary.requireCurrentVersion(version);
        summary.edit(TextRules.required(rawTitle, 256, "Title"), LocalDateTime.now(clock));
        replaceSections(summary, body);
        entities.flush();
        return summary.getVersion();
    }

    @Transactional
    public void submit(UUID id, int version) {
        Summary summary = load(id);
        summary.requireCurrentVersion(version);
        summary.submit(LocalDateTime.now(clock));
    }

    @Transactional
    public void publish(UUID id, int version, AdminUser admin) {
        Summary summary = load(id);
        summary.requireCurrentVersion(version);
        if (sections.findBySummaryIdOrderBySortOrder(id).isEmpty()) {
            throw new InvalidRequestException("Add at least one section before publishing");
        }
        summary.publish(admin.getUserId(), admin.getDisplayName(), LocalDateTime.now(clock));
    }

    @Transactional
    public void sendBack(UUID id, int version, String note, AdminUser admin) {
        Summary summary = load(id);
        summary.requireCurrentVersion(version);
        summary.sendBack(admin.getUserId(), TextRules.required(note, 1000, "Note"), LocalDateTime.now(clock));
    }

    @Transactional
    public void archive(UUID id, int version) {
        Summary summary = load(id);
        summary.requireCurrentVersion(version);
        summary.archive(LocalDateTime.now(clock));
    }

    private void replaceSections(Summary summary, List<AdminResponses.SectionText> body) {
        if (body == null || body.isEmpty() || body.size() > 12) {
            throw new InvalidRequestException("Add between 1 and 12 sections");
        }
        sections.deleteBySummaryId(summary.getId());
        entities.flush();
        int order = 0;
        for (AdminResponses.SectionText section : body) {
            sections.save(new SummarySection(
                    UUID.randomUUID(),
                    summary,
                    order,
                    TextRules.required(section.heading(), 256, "Heading"),
                    TextRules.required(section.body(), 8000, "Section text")));
            order++;
        }
    }

    private static PublishStatus parseStatus(String rawStatus) {
        if (rawStatus == null || rawStatus.isBlank()) {
            return null;
        }
        try {
            return PublishStatus.valueOf(rawStatus);
        } catch (IllegalArgumentException exception) {
            throw new InvalidRequestException("Unknown status");
        }
    }

    private Summary load(UUID id) {
        return summaries.findById(id).orElseThrow(() -> new NotFoundException("Summary not found"));
    }

    private AdminResponses.SummaryItem toItem(Summary summary) {
        return new AdminResponses.SummaryItem(
                summary.getId(),
                summary.getDocument().getId(),
                summary.getDocument().getCode(),
                summary.getLanguageCode(),
                summary.getTitle(),
                summary.getStatus().name(),
                summary.getVersion(),
                summary.isAiGenerated(),
                summary.getUpdatedAt(),
                summary.getPublishedByName());
    }

    private AdminResponses.SummaryBlock toBlock(Summary summary) {
        List<AdminResponses.SectionText> body = sections.findBySummaryIdOrderBySortOrder(summary.getId()).stream()
                .map(section -> new AdminResponses.SectionText(section.getHeading(), section.getBody()))
                .toList();
        return new AdminResponses.SummaryBlock(
                summary.getId(),
                summary.getDocument().getId(),
                summary.getLanguageCode(),
                summary.getTitle(),
                summary.getStatus().name(),
                summary.getVersion(),
                summary.isAiGenerated(),
                summary.getReviewNote(),
                summary.getPublishedByName(),
                summary.getPublishedAt(),
                body);
    }
}
