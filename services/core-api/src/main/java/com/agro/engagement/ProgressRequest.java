package com.agro.engagement;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Zero-based index of the section the farmer last reached. */
public record ProgressRequest(@NotNull @Min(0) @Max(1000) Integer section) {
}
