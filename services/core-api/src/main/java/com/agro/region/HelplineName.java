package com.agro.region;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "helpline_name")
public class HelplineName {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "helpline_id")
    private Helpline helpline;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

    @Column(nullable = false, length = 128)
    private String name;

    protected HelplineName() {
    }

    public HelplineName(UUID id, Helpline helpline, String languageCode, String name) {
        this.id = id;
        this.helpline = helpline;
        this.languageCode = languageCode;
        this.name = name;
    }
}
