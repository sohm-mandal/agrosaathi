package com.agro.engagement;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReadingProgressRepository extends JpaRepository<ReadingProgress, UUID> {

    Optional<ReadingProgress> findByUserIdAndDocumentId(UUID userId, UUID documentId);

    /** Most recently read first. Guides with no published summary in the language are left out. */
    @Query("""
            select new com.agro.engagement.ContinueReadingResponse(d.id, d.code, s.title, rp.lastSection)
            from ReadingProgress rp
            join rp.document d
            join Summary s on s.document = d
            where rp.user.id = :userId
              and s.languageCode = :language
              and s.status = com.agro.content.PublishStatus.PUBLISHED
            order by rp.updatedAt desc
            """)
    List<ContinueReadingResponse> findRecent(
            @Param("userId") UUID userId, @Param("language") String language, Pageable pageable);
}
