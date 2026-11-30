package com.agro.video;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VideoRepository extends JpaRepository<Video, UUID> {

    boolean existsByCode(String code);

    List<Video> findAllByOrderByCreatedAtDesc();

    List<Video> findByLinkedDocumentIdAndStatus(UUID documentId, VideoStatus status);

    @Query("select v.status, count(v) from Video v group by v.status")
    List<Object[]> countByStatus();

    @Query("""
            select v from Video v
            where v.status = com.agro.video.VideoStatus.PUBLISHED
              and v.uploadStatus = com.agro.video.UploadStatus.READY
              and (v.youtubePrivacy is null or v.youtubePrivacy <> 'private')
              and (:cropId is null or exists (
                    select 1 from VideoCrop link where link.videoId = v.id and link.cropId = :cropId))
            order by v.publishedAt desc
            """)
    List<Video> published(@Param("cropId") UUID cropId);
}
