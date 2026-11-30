package com.agro.engagement;

import java.util.UUID;

public record ContinueReadingResponse(UUID id, String code, String title, int lastSection) {
}
