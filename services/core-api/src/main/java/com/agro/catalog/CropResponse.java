package com.agro.catalog;

import java.util.UUID;

public record CropResponse(UUID id, String code, String name) {
}
