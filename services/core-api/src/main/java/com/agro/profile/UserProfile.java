package com.agro.profile;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_profile")
public class UserProfile {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "region_code", length = 32)
    private String regionCode;

    @Column(length = 64)
    private String district;

    @Column(name = "land_acres", precision = 7, scale = 2)
    private BigDecimal landAcres;

    @Column(name = "first_name", length = 64)
    private String firstName;

    @Column(name = "last_name", length = 64)
    private String lastName;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(name = "details_completed", nullable = false)
    private boolean detailsCompleted;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected UserProfile() {
    }

    public UserProfile(
            UUID userId,
            String firstName,
            String lastName,
            LocalDate dateOfBirth,
            String regionCode,
            String district,
            BigDecimal landAcres,
            boolean detailsCompleted,
            LocalDateTime updatedAt) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.dateOfBirth = dateOfBirth;
        this.regionCode = regionCode;
        this.district = district;
        this.landAcres = landAcres;
        this.detailsCompleted = detailsCompleted;
        this.updatedAt = updatedAt;
    }

    public String getRegionCode() {
        return regionCode;
    }

    public String getDistrict() {
        return district;
    }

    public BigDecimal getLandAcres() {
        return landAcres;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public boolean isDetailsCompleted() {
        return detailsCompleted;
    }
}
