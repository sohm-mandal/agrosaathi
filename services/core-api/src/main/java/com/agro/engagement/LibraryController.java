package com.agro.engagement;

import com.agro.content.DocumentSummaryResponse;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me")
public class LibraryController {

    private final LibraryService library;

    public LibraryController(LibraryService library) {
        this.library = library;
    }

    @GetMapping("/saved")
    public List<DocumentSummaryResponse> saved(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(defaultValue = "hi") String lang) {
        return library.listSaved(authorization, lang);
    }

    @PutMapping("/saved/{documentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID documentId) {
        library.save(authorization, documentId);
    }

    @DeleteMapping("/saved/{documentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unsave(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID documentId) {
        library.unsave(authorization, documentId);
    }

    @GetMapping("/progress")
    public List<ContinueReadingResponse> recent(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(defaultValue = "hi") String lang) {
        return library.listRecent(authorization, lang);
    }

    @PutMapping("/progress/{documentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void progress(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID documentId,
            @Valid @RequestBody ProgressRequest request) {
        library.recordProgress(authorization, documentId, request.section());
    }
}
