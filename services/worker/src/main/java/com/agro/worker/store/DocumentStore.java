package com.agro.worker.store;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentStore extends JpaRepository<StoredDocument, UUID> {
}
