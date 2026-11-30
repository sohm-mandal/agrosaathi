package com.agro.shared.language;

public class UnknownLanguageException extends RuntimeException {

    private final String languageCode;

    public UnknownLanguageException(String languageCode) {
        super("Unsupported language: " + languageCode);
        this.languageCode = languageCode;
    }

    public String languageCode() {
        return languageCode;
    }
}
