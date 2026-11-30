package com.agro.worker.summary;

public interface SummaryGenerator {

    GeneratedSummary generate(byte[] pdf, String languageCode);
}
