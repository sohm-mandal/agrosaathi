package com.agro.video;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VideoTitleRepository extends JpaRepository<VideoTitle, UUID> {

    List<VideoTitle> findByVideoId(UUID videoId);

    @Modifying
    @Query("delete from VideoTitle title where title.video.id = :videoId")
    void deleteByVideoId(@Param("videoId") UUID videoId);
}
