package com.agro.content;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentCropRepository extends JpaRepository<DocumentCrop, DocumentCrop.Key> {

    List<DocumentCrop> findByIdDocumentId(UUID documentId);

    void deleteByIdDocumentId(UUID documentId);
}
