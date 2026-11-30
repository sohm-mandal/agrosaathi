package com.agro.video;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.util.UUID;

@Entity
@Table(name = "video_crop")
@IdClass(VideoCrop.Key.class)
public class VideoCrop {

    @Id
    @Column(name = "video_id")
    private UUID videoId;

    @Id
    @Column(name = "crop_id")
    private UUID cropId;

    protected VideoCrop() {
    }

    public VideoCrop(UUID videoId, UUID cropId) {
        this.videoId = videoId;
        this.cropId = cropId;
    }

    public UUID getCropId() {
        return cropId;
    }

    public static class Key implements Serializable {
        private UUID videoId;
        private UUID cropId;

        public Key() {
        }

        public Key(UUID videoId, UUID cropId) {
            this.videoId = videoId;
            this.cropId = cropId;
        }

        @Override
        public boolean equals(Object other) {
            if (!(other instanceof Key key)) {
                return false;
            }
            return videoId.equals(key.videoId) && cropId.equals(key.cropId);
        }

        @Override
        public int hashCode() {
            return videoId.hashCode() * 31 + cropId.hashCode();
        }
    }
}
