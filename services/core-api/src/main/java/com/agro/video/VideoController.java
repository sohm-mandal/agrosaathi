package com.agro.video;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class VideoController {

    private final VideoQueryService videos;

    public VideoController(VideoQueryService videos) {
        this.videos = videos;
    }

    @GetMapping("/videos")
    public List<VideoCard> list(
            @RequestParam(defaultValue = "hi") String lang,
            @RequestParam(required = false) UUID crop) {
        return videos.list(lang, crop);
    }

    @GetMapping("/videos/{id}")
    public VideoCard one(@PathVariable UUID id, @RequestParam(defaultValue = "hi") String lang) {
        return videos.get(id, lang);
    }

    @PostMapping("/videos/{id}/views")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void view(
            @PathVariable UUID id,
            @RequestParam(defaultValue = "hi") String lang,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        videos.recordView(id, lang, authorization);
    }

    @GetMapping("/documents/{id}/videos")
    public List<VideoCard> forGuide(@PathVariable UUID id, @RequestParam(defaultValue = "hi") String lang) {
        return videos.forGuide(id, lang);
    }
}
