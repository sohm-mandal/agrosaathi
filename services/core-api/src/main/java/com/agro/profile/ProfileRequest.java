package com.agro.profile;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Every field is optional. A missing field clears the saved value. */
public record ProfileRequest(
        @Size(max = 64) String firstName,
        @Size(max = 64) String lastName,
        LocalDate dateOfBirth,
        @Size(max = 32) String regionCode,
        @Size(max = 64) String district,
        @DecimalMin("0.01") @Digits(integer = 5, fraction = 2) BigDecimal landAcres,
        Boolean detailsCompleted) {
}
