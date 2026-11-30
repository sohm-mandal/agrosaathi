package com.agro.content;

import com.agro.shared.JobStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SummarizationJobRepository extends JpaRepository<SummarizationJob, UUID> {

    List<SummarizationJob> findByDocumentIdOrderByCreatedAtDesc(UUID documentId);

    boolean existsByDocumentIdAndLanguageCodeAndStatusIn(UUID documentId, String languageCode, List<JobStatus> statuses);
}
