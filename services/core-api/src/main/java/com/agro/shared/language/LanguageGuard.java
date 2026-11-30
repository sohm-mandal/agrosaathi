package com.agro.shared.language;

import org.springframework.stereotype.Component;

@Component
public class LanguageGuard {

    private final SupportedLanguageRepository languages;

    public LanguageGuard(SupportedLanguageRepository languages) {
        this.languages = languages;
    }

    public String requireKnown(String languageCode) {
        String code = languageCode == null ? "" : languageCode.trim().toLowerCase();
        if (!languages.existsById(code)) {
            throw new UnknownLanguageException(code);
        }
        return code;
    }
}
