package com.agro.engagement;

import jakarta.validation.constraints.NotNull;

public record FeedbackRequest(@NotNull Boolean helpful) {
}
