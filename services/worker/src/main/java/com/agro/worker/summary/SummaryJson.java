package com.agro.worker.summary;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;

public final class SummaryJson {

    private static final ObjectMapper JSON = new ObjectMapper();

    private SummaryJson() {
    }

    public static GeneratedSummary parse(String raw) {
        String text = raw == null ? "" : raw.trim();
        if (text.startsWith("```")) {
            int start = text.indexOf('\n');
            int end = text.lastIndexOf("```");
            text = start >= 0 && end > start ? text.substring(start + 1, end).trim() : text;
        }
        try {
            JsonNode node = JSON.readTree(text);
            String title = clip(node.path("title").asText(""), 256);
            JsonNode sections = node.path("sections");
            if (title.isBlank() || !sections.isArray() || sections.isEmpty()) {
                throw new IllegalArgumentException("Gemini did not return a title and sections");
            }
            List<GeneratedSummary.Section> body = new ArrayList<>();
            for (JsonNode section : sections) {
                String heading = clip(section.path("heading").asText(""), 256);
                String paragraph = clip(section.path("body").asText(""), 8000);
                if (heading.isBlank() || paragraph.isBlank()) {
                    throw new IllegalArgumentException("Gemini returned an empty section");
                }
                body.add(new GeneratedSummary.Section(heading, paragraph));
                if (body.size() == 12) {
                    break;
                }
            }
            return new GeneratedSummary(title, body);
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalArgumentException("Gemini did not return JSON", exception);
        }
    }

    private static String clip(String value, int max) {
        String trimmed = value.trim();
        return trimmed.length() <= max ? trimmed : trimmed.substring(0, max);
    }
}
