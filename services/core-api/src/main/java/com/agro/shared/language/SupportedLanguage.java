package com.agro.shared.language;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "supported_language")
public class SupportedLanguage {

    @Id
    @Column(length = 8)
    private String code;

    @Column(name = "native_name", nullable = false, length = 64)
    private String nativeName;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(name = "speech_locale", nullable = false, length = 16)
    private String speechLocale;

    protected SupportedLanguage() {
    }

    public SupportedLanguage(String code, String nativeName, String speechLocale) {
        this.code = code;
        this.nativeName = nativeName;
        this.speechLocale = speechLocale;
        this.enabled = true;
    }

    public String getCode() {
        return code;
    }

    public String getNativeName() {
        return nativeName;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public String getSpeechLocale() {
        return speechLocale;
    }

    public void update(String nativeName, String speechLocale, boolean enabled) {
        this.nativeName = nativeName;
        this.speechLocale = speechLocale;
        this.enabled = enabled;
    }
}
