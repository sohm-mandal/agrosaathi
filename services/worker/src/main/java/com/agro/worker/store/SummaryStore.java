package com.agro.worker.store;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SummaryStore extends JpaRepository<StoredSummary, UUID> {

    Optional<StoredSummary> findByDocumentIdAndLanguageCode(UUID documentId, String languageCode);
}
