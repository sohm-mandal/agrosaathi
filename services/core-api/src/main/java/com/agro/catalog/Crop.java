package com.agro.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "crop")
public class Crop {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    protected Crop() {
    }

    public Crop(UUID id, String code) {
        this.id = id;
        this.code = code;
    }

    public UUID getId() {
        return id;
    }

    public String getCode() {
        return code;
    }
}
