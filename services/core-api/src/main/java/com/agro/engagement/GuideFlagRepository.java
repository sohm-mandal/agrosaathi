package com.agro.engagement;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GuideFlagRepository extends JpaRepository<GuideFlag, UUID> {

    Optional<GuideFlag> findFirstByUserIdAndDocumentIdAndStatus(UUID userId, UUID documentId, FlagStatus status);
}
