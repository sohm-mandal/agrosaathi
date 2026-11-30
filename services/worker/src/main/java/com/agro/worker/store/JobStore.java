package com.agro.worker.store;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobStore extends JpaRepository<StoredJob, UUID> {

    @Query("""
            select job from StoredJob job
            where job.status = 'QUEUED' and (job.nextAttemptAt is null or job.nextAttemptAt <= :now)
            order by job.createdAt
            """)
    List<StoredJob> ready(@Param("now") LocalDateTime now);
}
