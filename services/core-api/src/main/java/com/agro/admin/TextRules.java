package com.agro.admin;

import com.agro.shared.api.InvalidRequestException;
import java.util.Locale;

public final class TextRules {

    private TextRules() {
    }

    public static String code(String raw) {
        String code = raw == null ? "" : raw.trim().toLowerCase(Locale.ROOT);
        if (!code.matches("[a-z0-9-]{2,64}")) {
            throw new InvalidRequestException("Use 2 to 64 letters, numbers or dashes");
        }
        return code;
    }

    public static String required(String raw, int max, String label) {
        String value = raw == null ? "" : raw.trim();
        if (value.isEmpty() || value.length() > max) {
            throw new InvalidRequestException(label + " is required");
        }
        return value;
    }

    public static String optional(String raw, int max) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String value = raw.trim();
        if (value.length() > max) {
            throw new InvalidRequestException("A field is too long");
        }
        return value;
    }

    public static String normalizeQuestion(String raw) {
        String value = required(raw, 500, "Question");
        return value.toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
    }
}
