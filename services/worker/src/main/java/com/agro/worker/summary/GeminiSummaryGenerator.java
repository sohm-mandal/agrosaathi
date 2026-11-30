package com.agro.worker.summary;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.Base64;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Component
public class GeminiSummaryGenerator implements SummaryGenerator {

    private static final Map<String, String> NAMES = Map.of(
            "hi", "Hindi",
            "pa", "Punjabi",
            "mr", "Marathi",
            "en", "English");

    private final String apiKey;
    private final String model;
    private final RestClient http;
    private final ObjectMapper json;

    public GeminiSummaryGenerator(
            @Value("${agro.gemini.api-key:}") String apiKey,
            @Value("${agro.gemini.model:gemini-2.5-flash}") String model,
            RestClient.Builder builder,
            ObjectMapper json) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model;
        this.http = builder.baseUrl("https://generativelanguage.googleapis.com").build();
        this.json = json;
    }

    @Override
    public GeneratedSummary generate(byte[] pdf, String languageCode) {
        if (apiKey.isEmpty()) {
            throw new IllegalStateException("Gemini is not configured");
        }
        String language = NAMES.getOrDefault(languageCode, languageCode);
        ObjectNode text = json.createObjectNode().put("text", prompt(language));
        ObjectNode file = json.createObjectNode();
        file.putObject("inlineData")
                .put("mimeType", "application/pdf")
                .put("data", Base64.getEncoder().encodeToString(pdf));
        ObjectNode body = json.createObjectNode();
        body.putArray("contents").addObject().set("parts", json.createArrayNode().add(text).add(file));
        body.putObject("generationConfig").put("responseMimeType", "application/json");
        try {
            JsonNode response = http.post()
                    .uri("/v1beta/models/{model}:generateContent?key={key}", model, apiKey)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);
            String answer = response == null
                    ? ""
                    : response.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
            return SummaryJson.parse(answer);
        } catch (RestClientResponseException exception) {
            throw new IllegalStateException("Gemini returned " + exception.getStatusCode().value(), exception);
        }
    }

    private static String prompt(String language) {
        return "You write short farming guides for Indian farmers. Read the attached PDF and write the summary in "
                + language
                + ". Keep every dose, waiting period and warning exactly as the document states. Do not invent numbers. "
                + "Use simple words. Return only JSON: {\"title\":\"...\",\"sections\":[{\"heading\":\"...\",\"body\":\"...\"}]}. "
                + "Use three to six sections.";
    }
}
