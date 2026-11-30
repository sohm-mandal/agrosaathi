package com.agro.auth;

import jakarta.validation.constraints.NotBlank;

public record OtpRequest(@NotBlank String phone) {
}
