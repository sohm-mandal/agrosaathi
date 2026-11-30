package com.agro.admin;

import com.agro.catalog.CropRepository;
import com.agro.content.DocumentRepository;
import com.agro.shared.api.InvalidRequestException;
import com.agro.shared.language.SupportedLanguageRepository;
import com.agro.storage.FileChecks;
import com.agro.storage.FileStorage;
import com.agro.video.UploadStatus;
import com.agro.video.Video;
import com.agro.video.VideoCrop;
import com.agro.video.VideoCropRepository;
import com.agro.video.VideoRepository;
import com.agro.video.VideoSource;
import com.agro.video.VideoTitle;
import com.agro.video.VideoTitleRepository;
import com.agro.video.VideoUploadJob;
import com.agro.video.VideoUploadJobRepository;
import com.agro.video.YoutubeCheck;
import com.agro.video.YoutubeIds;
import com.agro.video.YoutubeLookup;
import jakarta.persistence.EntityManager;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminVideoService {

    private final VideoRepository videos;
    private final VideoTitleRepository titles;
    private final VideoCropRepository crops;
    private final VideoUploadJobRepository jobs;
    private final CropRepository catalog;
    private final DocumentRepository documents;
    private final SupportedLanguageRepository languages;
    private final YoutubeLookup youtube;
    private final FileStorage storage;
    private final EntityManager entities;
    private final Clock clock;
    private final long maxVideoBytes;

    public AdminVideoService(
            VideoRepository videos,
            VideoTitleRepository titles,
            VideoCropRepository crops,
            VideoUploadJobRepository jobs,
            CropRepository catalog,
            DocumentRepository documents,
            SupportedLanguageRepository languages,
            YoutubeLookup youtube,
            FileStorage storage,
            EntityManager entities,
            Clock clock,
            @Value("${agro.storage.max-video-bytes}") long maxVideoBytes) {
        this.videos = videos;
        this.titles = titles;
        this.crops = crops;
        this.jobs = jobs;
        this.catalog = catalog;
        this.documents = documents;
        this.languages = languages;
        this.youtube = youtube;
        this.storage = storage;
        this.entities = entities;
        this.clock = clock;
        this.maxVideoBytes = maxVideoBytes;
    }

    @Transactional
    public UUID createFromLink(
            AdminUser admin,
            String rawCode,
            String rawExpert,
            String youtubeUrl,
            UUID linkedDocumentId,
            List<UUID> cropIds,
            List<AdminResponses.TitleText> titleRows) {
        Video video = newVideo(admin, rawCode, rawExpert, VideoSource.LINK, UploadStatus.READY);
        YoutubeCheck check = youtube.check(YoutubeIds.parse(youtubeUrl));
        if (!check.found()) {
            throw new InvalidRequestException("YouTube has no video with that link");
        }
        video.attachLink(YoutubeIds.parse(youtubeUrl), check.privacy());
        videos.save(video);
        writeDetails(video, linkedDocumentId, cropIds, titleRows);
        return video.getId();
    }

    @Transactional
    public UUID createFromFile(
            AdminUser admin,
            String rawCode,
            String rawExpert,
            UUID linkedDocumentId,
            List<UUID> cropIds,
            List<AdminResponses.TitleText> titleRows,
            byte[] mp4) {
        FileChecks.mp4(mp4, maxVideoBytes);
        Video video = newVideo(admin, rawCode, rawExpert, VideoSource.UPLOAD, UploadStatus.QUEUED);
        video.attachFile(storage.save("videos", "mp4", mp4));
        videos.save(video);
        writeDetails(video, linkedDocumentId, cropIds, titleRows);
        jobs.save(new VideoUploadJob(UUID.randomUUID(), video.getId(), LocalDateTime.now(clock)));
        return video.getId();
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.VideoItem> list() {
        return videos.findAllByOrderByCreatedAtDesc().stream().map(this::toItem).toList();
    }

    @Transactional(readOnly = true)
    public AdminResponses.VideoDetail get(UUID id) {
        return toDetail(load(id));
    }

    @Transactional
    public void update(
            UUID id,
            String rawExpert,
            UUID linkedDocumentId,
            List<UUID> cropIds,
            List<AdminResponses.TitleText> titleRows) {
        Video video = load(id);
        video.editDetails(TextRules.required(rawExpert, 128, "Expert name"), checkedDocument(linkedDocumentId));
        replaceLinks(video, cropIds, titleRows);
    }

    @Transactional
    public void retry(UUID id) {
        Video video = load(id);
        video.queueRetry();
        jobs.save(new VideoUploadJob(UUID.randomUUID(), video.getId(), LocalDateTime.now(clock)));
    }

    @Transactional
    public void publish(UUID id, AdminUser admin) {
        Video video = load(id);
        if (titles.findByVideoId(id).isEmpty()) {
            throw new InvalidRequestException("Add a title before publishing");
        }
        video.publish(admin.getUserId(), admin.getDisplayName(), LocalDateTime.now(clock));
    }

    @Transactional
    public void archive(UUID id) {
        load(id).archive();
    }

    private Video newVideo(AdminUser admin, String rawCode, String rawExpert, VideoSource source, UploadStatus upload) {
        String code = TextRules.code(rawCode);
        if (videos.existsByCode(code)) {
            throw new DuplicateCodeException();
        }
        return new Video(
                UUID.randomUUID(),
                code,
                TextRules.required(rawExpert, 128, "Expert name"),
                source,
                upload,
                admin.getUserId(),
                LocalDateTime.now(clock));
    }

    private void writeDetails(Video video, UUID linkedDocumentId, List<UUID> cropIds, List<AdminResponses.TitleText> titleRows) {
        video.editDetails(video.getExpertName(), checkedDocument(linkedDocumentId));
        replaceLinks(video, cropIds, titleRows);
    }

    private void replaceLinks(Video video, List<UUID> cropIds, List<AdminResponses.TitleText> titleRows) {
        titles.deleteByVideoId(video.getId());
        crops.deleteByVideoId(video.getId());
        entities.flush();
        if (titleRows != null) {
            for (AdminResponses.TitleText row : titleRows) {
                String language = row.language() == null ? "" : row.language().trim().toLowerCase();
                if (!languages.existsById(language)) {
                    throw new InvalidRequestException("Unknown language");
                }
                titles.save(new VideoTitle(
                        UUID.randomUUID(),
                        video,
                        language,
                        TextRules.required(row.title(), 256, "Title"),
                        description(row.description())));
            }
        }
        if (cropIds != null) {
            for (UUID cropId : cropIds) {
                if (!catalog.existsById(cropId)) {
                    throw new NotFoundException("Crop not found");
                }
                crops.save(new VideoCrop(video.getId(), cropId));
            }
        }
    }

    private static String description(String raw) {
        String value = raw == null ? "" : raw.trim();
        if (value.length() > 2000) {
            throw new InvalidRequestException("Description is too long");
        }
        return value;
    }

    private UUID checkedDocument(UUID linkedDocumentId) {
        if (linkedDocumentId != null && !documents.existsById(linkedDocumentId)) {
            throw new NotFoundException("Guide not found");
        }
        return linkedDocumentId;
    }

    private Video load(UUID id) {
        return videos.findById(id).orElseThrow(() -> new NotFoundException("Video not found"));
    }

    private AdminResponses.VideoItem toItem(Video video) {
        return new AdminResponses.VideoItem(
                video.getId(),
                video.getCode(),
                video.getExpertName(),
                video.getStatus().name(),
                video.getUploadStatus().name(),
                video.getYoutubePrivacy(),
                video.getYoutubeVideoId(),
                video.getLastError());
    }

    private AdminResponses.VideoDetail toDetail(Video video) {
        return new AdminResponses.VideoDetail(
                video.getId(),
                video.getCode(),
                video.getExpertName(),
                video.getStatus().name(),
                video.getSource().name(),
                video.getUploadStatus().name(),
                video.getYoutubePrivacy(),
                video.getYoutubeVideoId(),
                video.getLastError(),
                video.getLinkedDocumentId(),
                video.getPublishedByName(),
                video.getPublishedAt(),
                titles.findByVideoId(video.getId()).stream()
                        .map(title -> new AdminResponses.TitleText(title.getLanguageCode(), title.getTitle(), title.getDescription()))
                        .toList(),
                crops.findByVideoId(video.getId()).stream().map(VideoCrop::getCropId).toList(),
                jobs.findByVideoIdOrderByCreatedAtDesc(video.getId()).stream()
                        .map(job -> new AdminResponses.JobBlock(
                                job.getId(), null, job.getStatus().name(), job.getAttempts(), job.getLastError(), job.getUpdatedAt()))
                        .toList());
    }
}
