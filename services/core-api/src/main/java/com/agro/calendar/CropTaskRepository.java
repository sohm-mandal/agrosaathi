package com.agro.calendar;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CropTaskRepository extends JpaRepository<CropTask, UUID> {

    @Query("""
            select new com.agro.calendar.CropTaskResponse(c.id, t.taskType, t.startMonth, t.endMonth)
            from CropTask t
            join t.crop c
            where t.region.code = :region
              and c.id in :cropIds
            order by t.startMonth, c.code, t.taskType
            """)
    List<CropTaskResponse> findForCrops(@Param("region") String region, @Param("cropIds") Collection<UUID> cropIds);
}
