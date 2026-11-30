package com.agro.worker.summary;

import java.util.List;

public record GeneratedSummary(String title, List<Section> sections) {

    public record Section(String heading, String body) {
    }
}
