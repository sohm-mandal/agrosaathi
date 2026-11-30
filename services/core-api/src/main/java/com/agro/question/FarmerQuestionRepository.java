package com.agro.question;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FarmerQuestionRepository extends JpaRepository<FarmerQuestion, java.util.UUID> {

    @Query("""
            select q.normalizedText, q.languageCode, count(q)
            from FarmerQuestion q
            where q.askedAt >= :since
            group by q.normalizedText, q.languageCode
            order by count(q) desc
            """)
    List<Object[]> mostAsked(@Param("since") LocalDateTime since);

    @Query("""
            select q.languageCode, count(q)
            from FarmerQuestion q
            where q.askedAt >= :since
            group by q.languageCode
            order by count(q) desc
            """)
    List<Object[]> byLanguage(@Param("since") LocalDateTime since);
}
