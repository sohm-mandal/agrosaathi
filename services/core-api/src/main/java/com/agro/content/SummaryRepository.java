package com.agro.content;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SummaryRepository extends JpaRepository<Summary, UUID> {

    @Query("""
            select new com.agro.content.DocumentSummaryResponse(d.id, d.code, s.title, d.topic, d.regionCode, d.district)
            from Summary s
            join s.document d
            where s.languageCode = :language
              and s.status = com.agro.content.PublishStatus.PUBLISHED
            order by d.createdAt desc, s.title
            """)
    List<DocumentSummaryResponse> findPublished(@Param("language") String language);

    Optional<Summary> findByDocumentIdAndLanguageCodeAndStatus(
            UUID documentId, String languageCode, PublishStatus status);

    Optional<Summary> findByDocumentIdAndLanguageCode(UUID documentId, String languageCode);

    List<Summary> findByStatusOrderByTitleAsc(PublishStatus status);

    List<Summary> findByLanguageCodeOrderByTitleAsc(String languageCode);

    List<Summary> findByStatusAndLanguageCodeOrderByTitleAsc(PublishStatus status, String languageCode);

    List<Summary> findAllByOrderByTitleAsc();

    List<Summary> findByDocumentId(UUID documentId);

    @Query("select s.status, count(s) from Summary s group by s.status")
    List<Object[]> countByStatus();
}
