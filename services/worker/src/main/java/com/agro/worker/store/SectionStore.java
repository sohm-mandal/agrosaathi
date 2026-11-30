package com.agro.worker.store;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SectionStore extends JpaRepository<StoredSection, UUID> {

    @Modifying
    @Query("delete from StoredSection section where section.summaryId = :summaryId")
    void deleteBySummaryId(@Param("summaryId") UUID summaryId);
}
