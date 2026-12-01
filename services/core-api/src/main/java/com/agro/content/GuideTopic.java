package com.agro.content;

import java.util.Arrays;
import java.util.Locale;
import java.util.Optional;

/** The four topic tiles on Home, plus general guides that appear only in Explore. */
public enum GuideTopic {
    GENERAL("general"),
    SEEDS("seeds"),
    FERTILIZER("fertilizer"),
    PESTS("pests"),
    MACHINES("machines");

    private final String code;

    GuideTopic(String code) {
        this.code = code;
    }

    public String code() {
        return code;
    }

    public static Optional<GuideTopic> find(String raw) {
        String wanted = raw == null ? "" : raw.trim().toLowerCase(Locale.ROOT);
        return Arrays.stream(values()).filter(topic -> topic.code.equals(wanted)).findFirst();
    }
}
