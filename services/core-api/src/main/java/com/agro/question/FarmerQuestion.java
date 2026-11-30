package com.agro.question;

import com.agro.auth.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "farmer_question")
public class FarmerQuestion {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @Column(name = "language_code", nullable = false, length = 8)
    private String languageCode;

    @Column(name = "question_text", nullable = false, length = 500)
    private String text;

    @Column(name = "normalized_text", nullable = false, length = 500)
    private String normalizedText;

    @Column(name = "asked_at", nullable = false)
    private LocalDateTime askedAt;

    protected FarmerQuestion() {
    }

    public FarmerQuestion(UUID id, AppUser user, String languageCode, String text, String normalizedText, LocalDateTime askedAt) {
        this.id = id;
        this.user = user;
        this.languageCode = languageCode;
        this.text = text;
        this.normalizedText = normalizedText;
        this.askedAt = askedAt;
    }
}
