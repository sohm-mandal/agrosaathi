package com.agro.engagement;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FlagRequest(@NotBlank @Size(max = 500) String reason) {
}
