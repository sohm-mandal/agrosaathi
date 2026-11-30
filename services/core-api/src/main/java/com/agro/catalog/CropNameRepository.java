package com.agro.catalog;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CropNameRepository extends JpaRepository<CropName, UUID> {

    List<CropName> findByCropId(UUID cropId);

    @Modifying
    @Query("delete from CropName name where name.crop.id = :cropId")
    void deleteByCropId(@Param("cropId") UUID cropId);
}
