package com.agro.video;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VideoUploadJobRepository extends JpaRepository<VideoUploadJob, UUID> {

    List<VideoUploadJob> findByVideoIdOrderByCreatedAtDesc(UUID videoId);
}
