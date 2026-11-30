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

    protected SupportedLanguage() {
    }

    public String getCode() {
        return code;
    }
}
