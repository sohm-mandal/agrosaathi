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
        SupportedLanguage language = languages.findById(code).orElseThrow(() -> new UnknownLanguageException(code));
        if (!language.isEnabled()) {
            throw new UnknownLanguageException(code);
        }
        return code;
    }
}
