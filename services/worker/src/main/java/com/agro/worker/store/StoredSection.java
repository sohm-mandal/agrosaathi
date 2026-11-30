package com.agro.worker.store;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "summary_section")
public class StoredSection {

    @Id
    private UUID id;

    @Column(name = "summary_id", nullable = false)
    private UUID summaryId;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(nullable = false, length = 256)
    private String heading;

    @Column(nullable = false, length = 8000)
    private String body;

    protected StoredSection() {
    }

    public StoredSection(UUID id, UUID summaryId, int sortOrder, String heading, String body) {
        this.id = id;
        this.summaryId = summaryId;
        this.sortOrder = sortOrder;
        this.heading = heading;
        this.body = body;
    }
}
