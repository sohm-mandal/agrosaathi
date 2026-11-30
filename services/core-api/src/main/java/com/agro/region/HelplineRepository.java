package com.agro.region;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HelplineRepository extends JpaRepository<Helpline, UUID> {

    /** Nationwide helplines plus those of the region, named in the language or in English. */
    @Query("""
            select new com.agro.region.HelplineResponse(
                h.id,
                coalesce(requested.name, fallback.name),
                h.phone)
            from Helpline h
            left join h.region r
            left join HelplineName requested
                on requested.helpline = h and requested.languageCode = :language
            left join HelplineName fallback
                on fallback.helpline = h and fallback.languageCode = 'en'
            where r is null or r.code = :region
            order by r.code nulls first, h.phone
            """)
    List<HelplineResponse> findForRegion(@Param("language") String language, @Param("region") String region);
}
