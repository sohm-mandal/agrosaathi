package com.agro.admin;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public final class AdminResponses {

    private AdminResponses() {
    }

    public record Me(UUID id, String phone, String displayName) {
    }

    public record Created(UUID id) {
    }

    public record SectionText(String heading, String body) {
    }

    public record LanguageState(String language, String summaryStatus, String jobStatus, String jobError) {
    }

    public record GuideItem(UUID id, String code, String sourceTitle, LocalDateTime createdAt, List<LanguageState> languages) {
    }

    /** Where a guide shows: one topic, the crops it is about, and a state or district when it is local. */
    public record Placement(String topic, String regionCode, String district, List<UUID> cropIds) {
    }

    public record SummaryBlock(
            UUID id,
            UUID documentId,
            String language,
            String title,
            String status,
            int version,
            boolean aiGenerated,
            String reviewNote,
            String publishedBy,
            LocalDateTime publishedAt,
            List<SectionText> sections) {
    }

    public record JobBlock(UUID id, String language, String status, int attempts, String lastError, LocalDateTime updatedAt) {
    }

    public record GuideDetail(
            UUID id,
            String code,
            String sourceTitle,
            String sourceUrl,
            boolean hasFile,
            List<SummaryBlock> summaries,
            List<JobBlock> jobs) {
    }

    public record SummaryItem(
            UUID id,
            UUID documentId,
            String code,
            String language,
            String title,
            String status,
            int version,
            boolean aiGenerated,
            LocalDateTime updatedAt,
            String publishedBy) {
    }

    public record CropItem(UUID id, String code, boolean active, Map<String, String> names) {
    }

    public record LanguageItem(String code, String nativeName, String speechLocale, boolean enabled) {
    }

    public record TitleText(String language, String title, String description) {
    }

    public record VideoItem(
            UUID id,
            String code,
            String expertName,
            String status,
            String uploadStatus,
            String youtubePrivacy,
            String youtubeVideoId,
            String lastError) {
    }

    public record VideoDetail(
            UUID id,
            String code,
            String expertName,
            String status,
            String source,
            String uploadStatus,
            String youtubePrivacy,
            String youtubeVideoId,
            String lastError,
            UUID linkedDocumentId,
            String publishedBy,
            LocalDateTime publishedAt,
            List<TitleText> titles,
            List<UUID> cropIds,
            List<JobBlock> jobs) {
    }

    public record LanguageCount(String language, long count) {
    }

    public record UnreadGuide(UUID summaryId, String code, String title, String language) {
    }

    public record Overview(
            Map<String, Long> summaries,
            Map<String, Long> videos,
            long reads,
            long questions,
            long videoViews,
            List<LanguageCount> questionsByLanguage,
            List<UnreadGuide> unreadGuides) {
    }

    public record GuideStat(UUID documentId, String code, String title, String language, long reads, long uniqueReaders) {
    }

    public record QuestionStat(String text, String language, long timesAsked) {
    }

    public record VideoStat(UUID videoId, String code, String title, long views) {
    }
}
