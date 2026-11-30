package com.agro.content;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<Document, UUID> {

    boolean existsByCode(String code);

    List<Document> findAllByOrderByCreatedAtDesc();
}
