package com.agro.content;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SummarySectionRepository extends JpaRepository<SummarySection, UUID> {

    List<SummarySection> findBySummaryIdOrderBySortOrder(UUID summaryId);

    @Modifying
    @Query("delete from SummarySection section where section.summary.id = :summaryId")
    void deleteBySummaryId(@Param("summaryId") UUID summaryId);
}
