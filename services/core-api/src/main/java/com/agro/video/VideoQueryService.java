package com.agro.video;

import com.agro.auth.AuthService;
import com.agro.content.GuideNotFoundException;
import com.agro.shared.language.LanguageGuard;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VideoQueryService {

    private final VideoRepository videos;
    private final VideoTitleRepository titles;
    private final VideoViewRepository views;
    private final LanguageGuard languages;
    private final AuthService auth;
    private final Clock clock;

    public VideoQueryService(
            VideoRepository videos,
            VideoTitleRepository titles,
            VideoViewRepository views,
            LanguageGuard languages,
            AuthService auth,
            Clock clock) {
        this.videos = videos;
        this.titles = titles;
        this.views = views;
        this.languages = languages;
        this.auth = auth;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<VideoCard> list(String languageCode, UUID cropId) {
        String language = languages.requireKnown(languageCode);
        return videos.published(cropId).stream().map(video -> card(video, language)).toList();
    }

    @Transactional(readOnly = true)
    public List<VideoCard> forGuide(UUID documentId, String languageCode) {
        String language = languages.requireKnown(languageCode);
        return videos.findByLinkedDocumentIdAndStatus(documentId, VideoStatus.PUBLISHED).stream()
                .filter(video -> video.getUploadStatus() == UploadStatus.READY)
                .filter(video -> video.getYoutubePrivacy() == null || !"private".equals(video.getYoutubePrivacy()))
                .map(video -> card(video, language))
                .toList();
    }

    @Transactional(readOnly = true)
    public VideoCard get(UUID id, String languageCode) {
        String language = languages.requireKnown(languageCode);
        Video video = videos.findById(id).orElseThrow(GuideNotFoundException::new);
        if (video.getStatus() != VideoStatus.PUBLISHED || video.getUploadStatus() != UploadStatus.READY) {
            throw new GuideNotFoundException();
        }
        if ("private".equals(video.getYoutubePrivacy())) {
            throw new GuideNotFoundException();
        }
        return card(video, language);
    }

    @Transactional
    public void recordView(UUID id, String languageCode, String authorization) {
        get(id, languageCode);
        Video video = videos.findById(id).orElseThrow(GuideNotFoundException::new);
        views.save(new VideoView(UUID.randomUUID(), video, auth.optionalUser(authorization), LocalDateTime.now(clock)));
    }

    private VideoCard card(Video video, String language) {
        List<VideoTitle> rows = titles.findByVideoId(video.getId());
        VideoTitle chosen = rows.stream()
                .filter(row -> row.getLanguageCode().equals(language))
                .findFirst()
                .orElseGet(() -> rows.stream().filter(row -> "en".equals(row.getLanguageCode())).findFirst().orElse(null));
        String title = chosen == null ? video.getCode() : chosen.getTitle();
        String description = chosen == null ? "" : chosen.getDescription();
        return new VideoCard(
                video.getId(),
                video.getCode(),
                title,
                description,
                video.getExpertName(),
                video.getYoutubeVideoId(),
                video.getPublishedByName(),
                video.getPublishedAt());
    }
}
