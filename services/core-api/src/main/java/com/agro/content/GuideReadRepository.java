package com.agro.content;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GuideReadRepository extends JpaRepository<GuideRead, UUID> {

    @Query("""
            select d.id, d.code, s.title, s.languageCode, count(r), count(distinct r.user.id)
            from GuideRead r
            join r.summary s
            join s.document d
            where r.readAt >= :since
            group by d.id, d.code, s.title, s.languageCode
            order by count(r) desc
            """)
    List<Object[]> mostRead(@Param("since") LocalDateTime since);

    @Query("""
            select s.id, d.code, s.title, s.languageCode
            from Summary s
            join s.document d
            where s.status = com.agro.content.PublishStatus.PUBLISHED
              and s.id not in (select r.summary.id from GuideRead r where r.readAt >= :since)
            order by s.title
            """)
    List<Object[]> unreadSince(@Param("since") LocalDateTime since);
}
