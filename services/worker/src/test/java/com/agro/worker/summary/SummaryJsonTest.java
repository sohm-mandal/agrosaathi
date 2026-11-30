package com.agro.worker.summary;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class SummaryJsonTest {

    @Test
    void readsTheRecordedGeminiShape() {
        GeneratedSummary summary = SummaryJson.parse("""
                {"title":"Aphids","sections":[{"heading":"Look","body":"Check the underside of leaves."}]}
                """);

        assertEquals("Aphids", summary.title());
        assertEquals("Look", summary.sections().get(0).heading());
    }

    @Test
    void rejectsTextThatIsNotASummary() {
        assertThrows(IllegalArgumentException.class, () -> SummaryJson.parse("not json"));
    }
}
