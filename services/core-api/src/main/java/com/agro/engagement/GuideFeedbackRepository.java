package com.agro.engagement;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GuideFeedbackRepository extends JpaRepository<GuideFeedback, UUID> {

    Optional<GuideFeedback> findByUserIdAndDocumentId(UUID userId, UUID documentId);
}
