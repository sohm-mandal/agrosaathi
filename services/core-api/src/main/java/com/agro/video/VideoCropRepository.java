package com.agro.video;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VideoCropRepository extends JpaRepository<VideoCrop, VideoCrop.Key> {

    List<VideoCrop> findByVideoId(UUID videoId);

    @Modifying
    @Query("delete from VideoCrop link where link.videoId = :videoId")
    void deleteByVideoId(@Param("videoId") UUID videoId);
}
