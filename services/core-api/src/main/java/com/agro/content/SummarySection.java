package com.agro.content;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "summary_section")
public class SummarySection {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "summary_id")
    private Summary summary;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(nullable = false, length = 256)
    private String heading;

    @Column(nullable = false, length = 8000)
    private String body;

    protected SummarySection() {
    }

    public SummarySection(UUID id, Summary summary, int sortOrder, String heading, String body) {
        this.id = id;
        this.summary = summary;
        this.sortOrder = sortOrder;
        this.heading = heading;
        this.body = body;
    }

    public String getHeading() {
        return heading;
    }

    public String getBody() {
        return body;
    }
}
