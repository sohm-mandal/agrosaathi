package com.agro.video;

import com.agro.shared.api.InvalidRequestException;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class RestYoutubeLookup implements YoutubeLookup {

    private final String apiKey;
    private final RestClient http;

    public RestYoutubeLookup(@Value("${agro.youtube.api-key:}") String apiKey, RestClient.Builder builder) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.http = builder.baseUrl("https://www.googleapis.com").build();
    }

    @Override
    public YoutubeCheck check(String videoId) {
        if (apiKey.isEmpty()) {
            return new YoutubeCheck(true, "unknown");
        }
        try {
            JsonNode body = http.get()
                    .uri(uri -> uri.path("/youtube/v3/videos")
                            .queryParam("part", "status")
                            .queryParam("id", videoId)
                            .queryParam("key", apiKey)
                            .build())
                    .retrieve()
                    .body(JsonNode.class);
            JsonNode items = body == null ? null : body.get("items");
            if (items == null || !items.isArray() || items.isEmpty()) {
                return new YoutubeCheck(false, null);
            }
            JsonNode privacy = items.get(0).path("status").path("privacyStatus");
            return new YoutubeCheck(true, privacy.isMissingNode() ? "unknown" : privacy.asText("unknown"));
        } catch (RestClientException exception) {
            throw new InvalidRequestException("YouTube could not be checked");
        }
    }
}
