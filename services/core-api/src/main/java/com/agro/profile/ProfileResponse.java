package com.agro.profile;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ProfileResponse(
        String firstName,
        String lastName,
        LocalDate dateOfBirth,
        String regionCode,
        String district,
        BigDecimal landAcres,
        boolean detailsCompleted) {

    static ProfileResponse empty() {
        return new ProfileResponse(null, null, null, null, null, null, false);
    }
}
