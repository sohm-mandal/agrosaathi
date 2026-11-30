package com.agro.region;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;

/** A phone line farmers can call. A helpline with no region is available everywhere. */
@Entity
@Table(name = "helpline")
public class Helpline {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_code")
    private Region region;

    @Column(nullable = false, length = 20)
    private String phone;

    protected Helpline() {
    }

    public Helpline(UUID id, Region region, String phone) {
        this.id = id;
        this.region = region;
        this.phone = phone;
    }
}
