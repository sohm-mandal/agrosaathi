package com.agro.shared.language;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupportedLanguageRepository extends JpaRepository<SupportedLanguage, String> {

    List<SupportedLanguage> findByEnabledTrueOrderByCodeAsc();

    List<SupportedLanguage> findAllByOrderByCodeAsc();
}
