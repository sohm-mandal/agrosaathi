package com.agro.engagement;

import com.agro.content.DocumentSummaryResponse;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SavedDocumentRepository extends JpaRepository<SavedDocument, UUID> {

    boolean existsByUserIdAndDocumentId(UUID userId, UUID documentId);

    Optional<SavedDocument> findByUserIdAndDocumentId(UUID userId, UUID documentId);

    /** Newest first. Guides with no published summary in the language are left out. */
    @Query("""
            select new com.agro.content.DocumentSummaryResponse(d.id, d.code, s.title, d.topic, d.regionCode, d.district)
            from SavedDocument sd
            join sd.document d
            join Summary s on s.document = d
            where sd.user.id = :userId
              and s.languageCode = :language
              and s.status = com.agro.content.PublishStatus.PUBLISHED
            order by sd.savedAt desc
            """)
    List<DocumentSummaryResponse> findSaved(@Param("userId") UUID userId, @Param("language") String language);
}
