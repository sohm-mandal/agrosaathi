package com.agro.shared.language;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/languages")
public class LanguageController {

    private final SupportedLanguageRepository languages;

    public LanguageController(SupportedLanguageRepository languages) {
        this.languages = languages;
    }

    @GetMapping
    public List<LanguageResponse> enabled() {
        return languages.findByEnabledTrueOrderByCodeAsc().stream()
                .map(language -> new LanguageResponse(language.getCode(), language.getNativeName(), language.getSpeechLocale()))
                .toList();
    }
}
