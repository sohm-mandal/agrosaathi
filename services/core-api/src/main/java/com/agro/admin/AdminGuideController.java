package com.agro.admin;

import com.agro.auth.AppUser;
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
@RequestMapping("/api/v1/admin")
public class AdminGuideController {

    private final AdminAccess access;
    private final AdminGuideService guides;

    public AdminGuideController(AdminAccess access, AdminGuideService guides) {
        this.access = access;
        this.guides = guides;
    }

    @GetMapping("/me")
    public AdminResponses.Me me(@RequestHeader(value = "Authorization", required = false) String authorization) {
        AdminUser admin = access.require(authorization);
        AppUser user = access.requireUser(authorization);
        return new AdminResponses.Me(user.getId(), user.getPhone(), admin.getDisplayName());
    }

    @GetMapping("/guides")
    public List<AdminResponses.GuideItem> list(@RequestHeader(value = "Authorization", required = false) String authorization) {
        access.require(authorization);
        return guides.list();
    }

    @PostMapping(value = "/guides", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public AdminResponses.Created create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam String code,
            @RequestParam String sourceTitle,
            @RequestParam(required = false) String sourceUrl,
            @RequestParam List<String> languages,
            @RequestParam MultipartFile file) throws java.io.IOException {
        AdminUser admin = access.require(authorization);
        UUID id = guides.create(admin, code, sourceTitle, sourceUrl, languages, file.getBytes());
        return new AdminResponses.Created(id);
    }

    @GetMapping("/guides/{id}")
    public AdminResponses.GuideDetail get(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        return guides.get(id);
    }

    @GetMapping("/guides/{id}/placement")
    public AdminResponses.Placement placement(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        return guides.placement(id);
    }

    @PutMapping("/guides/{id}/placement")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void place(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody AdminResponses.Placement request) {
        access.require(authorization);
        guides.place(id, request.topic(), request.regionCode(), request.district(), request.cropIds());
    }

    @GetMapping(value = "/guides/{id}/source", produces = MediaType.APPLICATION_PDF_VALUE)
    public byte[] source(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        return guides.source(id);
    }

    @PostMapping("/guides/{id}/summaries/{lang}/regenerate")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public AdminResponses.Created regenerate(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @PathVariable String lang) {
        access.require(authorization);
        return new AdminResponses.Created(guides.regenerate(id, lang));
    }

    @PostMapping("/guides/{id}/summaries/{lang}")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminResponses.Created writeByHand(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @PathVariable String lang) {
        access.require(authorization);
        return new AdminResponses.Created(guides.writeByHand(id, lang));
    }

    @PostMapping("/jobs/{id}/retry")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void retry(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id) {
        access.require(authorization);
        guides.retry(id);
    }
}
