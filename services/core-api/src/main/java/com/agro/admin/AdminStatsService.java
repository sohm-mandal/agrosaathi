package com.agro.admin;

import com.agro.content.GuideReadRepository;
import com.agro.content.PublishStatus;
import com.agro.content.SummaryRepository;
import com.agro.question.FarmerQuestionRepository;
import com.agro.shared.api.InvalidRequestException;
import com.agro.video.VideoRepository;
import com.agro.video.VideoStatus;
import com.agro.video.VideoTitleRepository;
import com.agro.video.VideoViewRepository;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminStatsService {

    private final SummaryRepository summaries;
    private final GuideReadRepository reads;
    private final FarmerQuestionRepository questions;
    private final VideoRepository videos;
    private final VideoViewRepository views;
    private final VideoTitleRepository titles;
    private final Clock clock;

    public AdminStatsService(
            SummaryRepository summaries,
            GuideReadRepository reads,
            FarmerQuestionRepository questions,
            VideoRepository videos,
            VideoViewRepository views,
            VideoTitleRepository titles,
            Clock clock) {
        this.summaries = summaries;
        this.reads = reads;
        this.questions = questions;
        this.videos = videos;
        this.views = views;
        this.titles = titles;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AdminResponses.Overview overview(int days) {
        LocalDateTime since = since(days);
        Map<String, Long> summaryCounts = new LinkedHashMap<>();
        for (PublishStatus status : PublishStatus.values()) {
            summaryCounts.put(status.name(), 0L);
        }
        for (Object[] row : summaries.countByStatus()) {
            summaryCounts.put(((PublishStatus) row[0]).name(), (Long) row[1]);
        }
        Map<String, Long> videoCounts = new LinkedHashMap<>();
        for (VideoStatus status : VideoStatus.values()) {
            videoCounts.put(status.name(), 0L);
        }
        for (Object[] row : videos.countByStatus()) {
            videoCounts.put(((VideoStatus) row[0]).name(), (Long) row[1]);
        }
        List<AdminResponses.UnreadGuide> unread = reads.unreadSince(since).stream()
                .limit(10)
                .map(row -> new AdminResponses.UnreadGuide((UUID) row[0], (String) row[1], (String) row[2], (String) row[3]))
                .toList();
        return new AdminResponses.Overview(
                summaryCounts,
                videoCounts,
                reads.mostRead(since).stream().mapToLong(row -> (Long) row[4]).sum(),
                questions.mostAsked(since).stream().mapToLong(row -> (Long) row[2]).sum(),
                views.mostWatched(since).stream().mapToLong(row -> (Long) row[2]).sum(),
                questions.byLanguage(since).stream()
                        .map(row -> new AdminResponses.LanguageCount((String) row[0], (Long) row[1]))
                        .toList(),
                unread);
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.GuideStat> guides(int days, int limit) {
        return reads.mostRead(since(days)).stream()
                .limit(bounded(limit))
                .map(row -> new AdminResponses.GuideStat(
                        (UUID) row[0], (String) row[1], (String) row[2], (String) row[3], (Long) row[4], (Long) row[5]))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.QuestionStat> questions(int days, int limit) {
        return questions.mostAsked(since(days)).stream()
                .limit(bounded(limit))
                .map(row -> new AdminResponses.QuestionStat((String) row[0], (String) row[1], (Long) row[2]))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.VideoStat> videos(int days, int limit) {
        return views.mostWatched(since(days)).stream()
                .limit(bounded(limit))
                .map(row -> new AdminResponses.VideoStat((UUID) row[0], (String) row[1], titleFor((UUID) row[0]), (Long) row[2]))
                .toList();
    }

    private String titleFor(UUID videoId) {
        return titles.findByVideoId(videoId).stream()
                .filter(title -> "en".equals(title.getLanguageCode()))
                .map(com.agro.video.VideoTitle::getTitle)
                .findFirst()
                .orElseGet(() -> titles.findByVideoId(videoId).stream()
                        .map(com.agro.video.VideoTitle::getTitle)
                        .findFirst()
                        .orElse(""));
    }

    private LocalDateTime since(int days) {
        if (days < 1 || days > 90) {
            throw new InvalidRequestException("Choose between 1 and 90 days");
        }
        return LocalDateTime.now(clock).minusDays(days);
    }

    private static int bounded(int limit) {
        if (limit < 1 || limit > 50) {
            throw new InvalidRequestException("Choose a limit between 1 and 50");
        }
        return limit;
    }
}
