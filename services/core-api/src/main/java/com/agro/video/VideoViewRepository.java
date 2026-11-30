package com.agro.video;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VideoViewRepository extends JpaRepository<VideoView, UUID> {

    @Query("""
            select v.id, v.code, count(view)
            from VideoView view
            join view.video v
            where view.viewedAt >= :since
            group by v.id, v.code
            order by count(view) desc
            """)
    List<Object[]> mostWatched(@Param("since") LocalDateTime since);
}
