package com.agro.admin;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminCatalogController {

    private final AdminAccess access;
    private final AdminCatalogService catalog;

    public AdminCatalogController(AdminAccess access, AdminCatalogService catalog) {
        this.access = access;
        this.catalog = catalog;
    }

    @GetMapping("/crops")
    public List<AdminResponses.CropItem> crops(@RequestHeader(value = "Authorization", required = false) String authorization) {
        access.require(authorization);
        return catalog.crops();
    }

    @PostMapping("/crops")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminResponses.Created createCrop(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody CropRequest request) {
        access.require(authorization);
        return new AdminResponses.Created(catalog.createCrop(request.code(), request.names()));
    }

    @PutMapping("/crops/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateCrop(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID id,
            @RequestBody CropUpdate request) {
        access.require(authorization);
        catalog.updateCrop(id, request.active(), request.names());
    }

    @GetMapping("/languages")
    public List<AdminResponses.LanguageItem> languages(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        access.require(authorization);
        return catalog.languages();
    }

    @PostMapping("/languages")
    @ResponseStatus(HttpStatus.CREATED)
    public void createLanguage(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody LanguageRequest request) {
        access.require(authorization);
        catalog.createLanguage(request.code(), request.nativeName(), request.speechLocale());
    }

    @PutMapping("/languages/{code}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateLanguage(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable String code,
            @RequestBody LanguageUpdate request) {
        access.require(authorization);
        catalog.updateLanguage(code, request.nativeName(), request.speechLocale(), request.enabled());
    }

    public record CropRequest(String code, Map<String, String> names) {
    }

    public record CropUpdate(boolean active, Map<String, String> names) {
    }

    public record LanguageRequest(String code, String nativeName, String speechLocale) {
    }

    public record LanguageUpdate(String nativeName, String speechLocale, boolean enabled) {
    }
}
