package com.agro.content;

import java.util.UUID;

public record DocumentSummaryResponse(UUID id, String code, String title) {
}
