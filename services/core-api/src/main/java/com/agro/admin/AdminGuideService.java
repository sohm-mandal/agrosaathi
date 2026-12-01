package com.agro.admin;

import com.agro.catalog.CropRepository;
import com.agro.content.Document;
import com.agro.content.DocumentCrop;
import com.agro.content.DocumentCropRepository;
import com.agro.content.DocumentRepository;
import com.agro.content.GuideTopic;
import com.agro.content.InvalidTransitionException;
import com.agro.content.PublishStatus;
import com.agro.content.SummarizationJob;
import com.agro.content.SummarizationJobRepository;
import com.agro.content.Summary;
import com.agro.content.SummaryRepository;
import com.agro.content.SummarySection;
import com.agro.content.SummarySectionRepository;
import com.agro.region.RegionGuard;
import com.agro.shared.JobStatus;
import com.agro.shared.api.InvalidRequestException;
import com.agro.shared.language.SupportedLanguage;
import com.agro.shared.language.SupportedLanguageRepository;
import com.agro.storage.FileChecks;
import com.agro.storage.FileStorage;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminGuideService {

    private final DocumentRepository documents;
    private final SummaryRepository summaries;
    private final SummarySectionRepository sections;
    private final SummarizationJobRepository jobs;
    private final SupportedLanguageRepository languages;
    private final DocumentCropRepository documentCrops;
    private final CropRepository crops;
    private final RegionGuard regions;
    private final FileStorage storage;
    private final Clock clock;
    private final long maxPdfBytes;

    public AdminGuideService(
            DocumentRepository documents,
            SummaryRepository summaries,
            SummarySectionRepository sections,
            SummarizationJobRepository jobs,
            SupportedLanguageRepository languages,
            DocumentCropRepository documentCrops,
            CropRepository crops,
            RegionGuard regions,
            FileStorage storage,
            Clock clock,
            @Value("${agro.storage.max-pdf-bytes}") long maxPdfBytes) {
        this.documents = documents;
        this.summaries = summaries;
        this.sections = sections;
        this.jobs = jobs;
        this.languages = languages;
        this.documentCrops = documentCrops;
        this.crops = crops;
        this.regions = regions;
        this.storage = storage;
        this.clock = clock;
        this.maxPdfBytes = maxPdfBytes;
    }

    @Transactional
    public UUID create(AdminUser admin, String rawCode, String rawTitle, String rawUrl, List<String> rawLanguages, byte[] pdf) {
        String code = TextRules.code(rawCode);
        String title = TextRules.required(rawTitle, 256, "Source title");
        String url = TextRules.optional(rawUrl, 1024);
        List<String> chosen = enabledLanguages(rawLanguages);
        FileChecks.pdf(pdf, maxPdfBytes);
        if (documents.existsByCode(code)) {
            throw new DuplicateCodeException();
        }
        LocalDateTime now = LocalDateTime.now(clock);
        Document document = new Document(UUID.randomUUID(), code, now);
        String key = storage.save("guides", "pdf", pdf);
        document.attachSource(title, url, key, pdf.length, admin.getUserId());
        documents.save(document);
        for (String language : chosen) {
            jobs.save(new SummarizationJob(UUID.randomUUID(), document.getId(), language, now));
        }
        return document.getId();
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.GuideItem> list() {
        return documents.findAllByOrderByCreatedAtDesc().stream().map(this::toItem).toList();
    }

    @Transactional(readOnly = true)
    public AdminResponses.GuideDetail get(UUID id) {
        Document document = documents.findById(id).orElseThrow(() -> new NotFoundException("Guide not found"));
        List<AdminResponses.SummaryBlock> summaryBlocks = summaries.findByDocumentId(id).stream()
                .map(this::toBlock)
                .toList();
        List<AdminResponses.JobBlock> jobBlocks = jobs.findByDocumentIdOrderByCreatedAtDesc(id).stream()
                .map(this::toJob)
                .toList();
        return new AdminResponses.GuideDetail(
                document.getId(),
                document.getCode(),
                document.getSourceTitle(),
                document.getSourceUrl(),
                document.getSourceFileKey() != null,
                summaryBlocks,
                jobBlocks);
    }

    @Transactional(readOnly = true)
    public AdminResponses.Placement placement(UUID id) {
        Document document = documents.findById(id).orElseThrow(() -> new NotFoundException("Guide not found"));
        List<UUID> cropIds = documentCrops.findByIdDocumentId(id).stream().map(DocumentCrop::getCropId).toList();
        return new AdminResponses.Placement(
                document.getTopic(), document.getRegionCode(), document.getDistrict(), cropIds);
    }

    /**
     * Sets where a guide shows. No state means everywhere. A state alone means that state. A district needs a state.
     * Crops left empty mean every crop. This applies to every language of the guide.
     */
    @Transactional
    public void place(UUID id, String rawTopic, String rawRegion, String rawDistrict, List<UUID> rawCropIds) {
        Document document = documents.findById(id).orElseThrow(() -> new NotFoundException("Guide not found"));
        GuideTopic topic = GuideTopic.find(rawTopic).orElseThrow(() -> new InvalidRequestException("Unknown topic"));
        String region = rawRegion == null || rawRegion.isBlank() ? null : regions.requireKnown(rawRegion);
        String district = TextRules.optional(rawDistrict, 64);
        if (district != null) {
            if (region == null) {
                throw new InvalidRequestException("Choose a state before a district");
            }
            district = district.replaceAll("\\s+", " ");
        }
        List<UUID> cropIds = rawCropIds == null ? List.of() : rawCropIds.stream().distinct().toList();
        if (crops.findAllById(cropIds).size() != cropIds.size()) {
            throw new InvalidRequestException("Unknown crop");
        }
        document.placeAt(topic, region, district);
        documentCrops.deleteByIdDocumentId(id);
        documentCrops.flush();
        documentCrops.saveAll(cropIds.stream().map(cropId -> new DocumentCrop(id, cropId)).collect(Collectors.toList()));
    }

    @Transactional(readOnly = true)
    public byte[] source(UUID id) {
        Document document = documents.findById(id).orElseThrow(() -> new NotFoundException("Guide not found"));
        if (document.getSourceFileKey() == null) {
            throw new NotFoundException("This guide has no source file");
        }
        try (InputStream input = storage.open(document.getSourceFileKey())) {
            return input.readAllBytes();
        } catch (IOException exception) {
            throw new UncheckedIOException(exception);
        }
    }

    @Transactional
    public UUID regenerate(UUID documentId, String rawLanguage) {
        Document document = documents.findById(documentId).orElseThrow(() -> new NotFoundException("Guide not found"));
        if (document.getSourceFileKey() == null) {
            throw new InvalidRequestException("This guide has no source PDF");
        }
        String language = enabledLanguage(rawLanguage);
        summaries.findByDocumentIdAndLanguageCode(documentId, language).ifPresent(summary -> {
            if (summary.getStatus() == PublishStatus.PUBLISHED || summary.getStatus() == PublishStatus.ARCHIVED) {
                throw new InvalidTransitionException();
            }
        });
        if (jobs.existsByDocumentIdAndLanguageCodeAndStatusIn(documentId, language, List.of(JobStatus.QUEUED, JobStatus.RUNNING))) {
            throw new InvalidRequestException("A summary is already being written for this language");
        }
        LocalDateTime now = LocalDateTime.now(clock);
        SummarizationJob job = jobs.save(new SummarizationJob(UUID.randomUUID(), documentId, language, now));
        return job.getId();
    }

    @Transactional
    public void retry(UUID jobId) {
        SummarizationJob job = jobs.findById(jobId).orElseThrow(() -> new NotFoundException("Job not found"));
        if (job.getStatus() != JobStatus.FAILED) {
            throw new InvalidTransitionException();
        }
        job.queueAgain(LocalDateTime.now(clock));
    }

    @Transactional
    public UUID writeByHand(UUID documentId, String rawLanguage) {
        Document document = documents.findById(documentId).orElseThrow(() -> new NotFoundException("Guide not found"));
        String language = enabledLanguage(rawLanguage);
        if (summaries.findByDocumentIdAndLanguageCode(documentId, language).isPresent()) {
            throw new DuplicateCodeException();
        }
        Summary summary = summaries.save(new Summary(
                UUID.randomUUID(),
                document,
                language,
                document.getSourceTitle() == null ? document.getCode() : document.getSourceTitle(),
                PublishStatus.DRAFT));
        sections.save(new SummarySection(UUID.randomUUID(), summary, 0, "Summary", "Replace this text."));
        return summary.getId();
    }

    private List<String> enabledLanguages(List<String> rawLanguages) {
        if (rawLanguages == null || rawLanguages.isEmpty()) {
            throw new InvalidRequestException("Choose at least one language");
        }
        List<String> chosen = new ArrayList<>();
        for (String raw : rawLanguages) {
            String language = enabledLanguage(raw);
            if (!chosen.contains(language)) {
                chosen.add(language);
            }
        }
        return chosen;
    }

    private String enabledLanguage(String raw) {
        String code = raw == null ? "" : raw.trim().toLowerCase();
        SupportedLanguage language = languages.findById(code).orElseThrow(() -> new InvalidRequestException("Unknown language"));
        if (!language.isEnabled()) {
            throw new InvalidRequestException("That language is turned off");
        }
        return language.getCode();
    }

    private AdminResponses.GuideItem toItem(Document document) {
        List<Summary> rows = summaries.findByDocumentId(document.getId());
        List<SummarizationJob> documentJobs = jobs.findByDocumentIdOrderByCreatedAtDesc(document.getId());
        List<AdminResponses.LanguageState> states = new ArrayList<>();
        for (Summary summary : rows) {
            SummarizationJob latest = latest(documentJobs, summary.getLanguageCode());
            states.add(new AdminResponses.LanguageState(
                    summary.getLanguageCode(),
                    summary.getStatus().name(),
                    latest == null ? null : latest.getStatus().name(),
                    latest == null ? null : latest.getLastError()));
        }
        return new AdminResponses.GuideItem(
                document.getId(), document.getCode(), document.getSourceTitle(), document.getCreatedAt(), states);
    }

    private SummarizationJob latest(List<SummarizationJob> documentJobs, String language) {
        return documentJobs.stream().filter(job -> job.getLanguageCode().equals(language)).findFirst().orElse(null);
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

    private AdminResponses.JobBlock toJob(SummarizationJob job) {
        return new AdminResponses.JobBlock(
                job.getId(),
                job.getLanguageCode(),
                job.getStatus().name(),
                job.getAttempts(),
                job.getLastError(),
                job.getUpdatedAt());
    }
}
