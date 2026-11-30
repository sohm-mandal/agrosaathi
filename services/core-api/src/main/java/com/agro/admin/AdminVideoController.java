package com.agro.admin;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.agro.shared.api.InvalidRequestException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin/videos")
public class AdminVideoController {

    private final AdminAccess access;
    private final AdminVideoService videos;
    private final ObjectMapper json;

    public AdminVideoController(AdminAccess access, AdminVideoService videos, ObjectMapper json) {
        this.access = access;
        this.videos = videos;
        this.json = json;
    }

    @GetMapping
    public List<AdminResponses.VideoItem> list(@RequestHeader(value = "Authorization", required = false) String authorization) {
        access.require(authorization);
        return videos.list();
    }

    @GetMapping("/{id}")
    public AdminResponses.VideoDetail get(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        return videos.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminResponses.Created fromLink(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody LinkRequest request) {
        AdminUser admin = access.require(authorization);
        return new AdminResponses.Created(videos.createFromLink(
                admin,
                request.code(),
                request.expertName(),
                request.youtubeUrl(),
                request.linkedDocumentId(),
                request.cropIds(),
                request.titles()));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public AdminResponses.Created fromFile(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam String code,
            @RequestParam String expertName,
            @RequestParam(required = false) UUID linkedDocumentId,
            @RequestParam(required = false) List<UUID> cropIds,
            @RequestParam(required = false) String titles,
            @RequestParam MultipartFile file) throws java.io.IOException {
        AdminUser admin = access.require(authorization);
        return new AdminResponses.Created(videos.createFromFile(
                admin, code, expertName, linkedDocumentId, cropIds, readTitles(titles), file.getBytes()));
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody UpdateRequest request) {
        access.require(authorization);
        videos.update(id, request.expertName(), request.linkedDocumentId(), request.cropIds(), request.titles());
    }

    @PostMapping("/{id}/retry")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void retry(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        videos.retry(id);
    }

    @PostMapping("/{id}/publish")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void publish(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        videos.publish(id, access.require(authorization));
    }

    @PostMapping("/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void archive(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        videos.archive(id);
    }

    private List<AdminResponses.TitleText> readTitles(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        try {
            return json.readValue(raw, new TypeReference<>() {
            });
        } catch (java.io.IOException exception) {
            throw new InvalidRequestException("Titles must be a JSON list");
        }
    }

    public record LinkRequest(
            String code,
            String expertName,
            String youtubeUrl,
            UUID linkedDocumentId,
            List<UUID> cropIds,
            List<AdminResponses.TitleText> titles) {
    }

    public record UpdateRequest(
            String expertName,
            UUID linkedDocumentId,
            List<UUID> cropIds,
            List<AdminResponses.TitleText> titles) {
    }
}
