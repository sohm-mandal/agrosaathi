package com.agro.content;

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
@RequestMapping("/api/v1/documents")
public class DocumentController {

    private final DocumentService documents;

    public DocumentController(DocumentService documents) {
        this.documents = documents;
    }

    @GetMapping
    public List<DocumentSummaryResponse> published(@RequestParam(defaultValue = "hi") String lang) {
        return documents.listPublished(lang);
    }

    @GetMapping("/{id}")
    public GuideResponse guide(@PathVariable UUID id, @RequestParam(defaultValue = "hi") String lang) {
        return documents.getPublishedGuide(id, lang);
    }

    @PostMapping("/{id}/reads")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void read(
            @PathVariable UUID id,
            @RequestParam(defaultValue = "hi") String lang,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        documents.recordRead(id, lang, authorization);
    }
}
