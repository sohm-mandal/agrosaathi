package com.agro.admin;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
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

@RestController
@RequestMapping("/api/v1/admin/summaries")
public class AdminReviewController {

    private final AdminAccess access;
    private final AdminReviewService reviews;

    public AdminReviewController(AdminAccess access, AdminReviewService reviews) {
        this.access = access;
        this.reviews = reviews;
    }

    @GetMapping
    public List<AdminResponses.SummaryItem> list(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String lang) {
        access.require(authorization);
        return reviews.list(status, lang);
    }

    @GetMapping("/{id}")
    public AdminResponses.SummaryBlock get(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        return reviews.get(id);
    }

    @PutMapping("/{id}")
    public VersionResponse edit(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody SummaryEdit request) {
        access.require(authorization);
        return new VersionResponse(reviews.edit(id, request.version(), request.title(), request.sections()));
    }

    @PostMapping("/{id}/submit")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void submit(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody VersionRequest request) {
        access.require(authorization);
        reviews.submit(id, request.version());
    }

    @PostMapping("/{id}/publish")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void publish(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody VersionRequest request) {
        reviews.publish(id, request.version(), access.require(authorization));
    }

    @PostMapping("/{id}/send-back")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void sendBack(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody SendBackRequest request) {
        reviews.sendBack(id, request.version(), request.note(), access.require(authorization));
    }

    @PostMapping("/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void archive(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody VersionRequest request) {
        access.require(authorization);
        reviews.archive(id, request.version());
    }

    public record SummaryEdit(String title, int version, List<AdminResponses.SectionText> sections) {
    }

    public record VersionRequest(int version) {
    }

    public record VersionResponse(int version) {
    }

    public record SendBackRequest(int version, String note) {
    }
}
