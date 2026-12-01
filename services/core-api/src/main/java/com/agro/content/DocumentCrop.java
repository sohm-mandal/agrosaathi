package com.agro.content;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "document_crop")
public class DocumentCrop {

    @EmbeddedId
    private Key id;

    protected DocumentCrop() {
    }

    public DocumentCrop(UUID documentId, UUID cropId) {
        this.id = new Key(documentId, cropId);
    }

    public UUID getDocumentId() {
        return id.documentId;
    }

    public UUID getCropId() {
        return id.cropId;
    }

    @Embeddable
    public static class Key implements Serializable {

        @Column(name = "document_id")
        private UUID documentId;

        @Column(name = "crop_id")
        private UUID cropId;

        protected Key() {
        }

        Key(UUID documentId, UUID cropId) {
            this.documentId = documentId;
            this.cropId = cropId;
        }

        @Override
        public boolean equals(Object other) {
            return other instanceof Key key
                    && Objects.equals(documentId, key.documentId)
                    && Objects.equals(cropId, key.cropId);
        }

        @Override
        public int hashCode() {
            return Objects.hash(documentId, cropId);
        }
    }
}
