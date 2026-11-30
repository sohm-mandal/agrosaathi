package com.agro.catalog;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CropRepository extends JpaRepository<Crop, UUID> {

    boolean existsByCode(String code);

    List<Crop> findAllByOrderByCodeAsc();

    @Query("""
            select new com.agro.catalog.CropResponse(
                c.id,
                c.code,
                coalesce(requested.name, fallback.name))
            from Crop c
            left join CropName requested
                on requested.crop = c and requested.languageCode = :language
            left join CropName fallback
                on fallback.crop = c and fallback.languageCode = 'en'
            where c.active = true
            order by c.code
            """)
    List<CropResponse> findAllInLanguage(@Param("language") String language);
}
