package com.agro.worker.store;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TitleStore extends JpaRepository<StoredTitle, UUID> {

    List<StoredTitle> findByVideoId(UUID videoId);
}
