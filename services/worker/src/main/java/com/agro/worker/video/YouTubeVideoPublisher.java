package com.agro.worker.video;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.net.URI;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Component
public class YouTubeVideoPublisher implements VideoPublisher {

    private final String clientId;
    private final String clientSecret;
    private final String refreshToken;
    private final RestClient http;
    private final ObjectMapper json;

    public YouTubeVideoPublisher(
            @Value("${agro.youtube.client-id:}") String clientId,
            @Value("${agro.youtube.client-secret:}") String clientSecret,
            @Value("${agro.youtube.refresh-token:}") String refreshToken,
            RestClient.Builder builder,
            ObjectMapper json) {
        this.clientId = blank(clientId);
        this.clientSecret = blank(clientSecret);
        this.refreshToken = blank(refreshToken);
        this.http = builder.build();
        this.json = json;
    }

    @Override
    public PublishedVideo publish(String title, String description, byte[] mp4) {
        if (clientId.isEmpty() || clientSecret.isEmpty() || refreshToken.isEmpty()) {
            throw new IllegalStateException("YouTube upload is not configured");
        }
        String access = accessToken();
        ObjectNode metadata = json.createObjectNode();
        metadata.putObject("snippet").put("title", title).put("description", description == null ? "" : description);
        metadata.putObject("status").put("privacyStatus", "unlisted").put("selfDeclaredMadeForKids", false);
        try {
            URI location = http.post()
                    .uri("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status")
                    .header("Authorization", "Bearer " + access)
                    .header("X-Upload-Content-Type", "video/mp4")
                    .header("X-Upload-Content-Length", String.valueOf(mp4.length))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(metadata)
                    .retrieve()
                    .toBodilessEntity()
                    .getHeaders()
                    .getLocation();
            if (location == null) {
                throw new IllegalStateException("YouTube did not accept the upload");
            }
            JsonNode uploaded = http.put()
                    .uri(location)
                    .header("Authorization", "Bearer " + access)
                    .contentType(MediaType.parseMediaType("video/mp4"))
                    .body(mp4)
                    .retrieve()
                    .body(JsonNode.class);
            String videoId = uploaded == null ? "" : uploaded.path("id").asText("");
            if (videoId.isBlank()) {
                throw new IllegalStateException("YouTube did not return a video id");
            }
            String privacy = uploaded.path("status").path("privacyStatus").asText("unlisted");
            return new PublishedVideo(videoId, privacy);
        } catch (RestClientResponseException exception) {
            throw new IllegalStateException("YouTube returned " + exception.getStatusCode().value(), exception);
        }
    }

    private String accessToken() {
        LinkedMultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("client_id", clientId);
        form.add("client_secret", clientSecret);
        form.add("refresh_token", refreshToken);
        form.add("grant_type", "refresh_token");
        JsonNode body = http.post()
                .uri("https://oauth2.googleapis.com/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(JsonNode.class);
        String token = body == null ? "" : body.path("access_token").asText("");
        if (token.isBlank()) {
            throw new IllegalStateException("YouTube did not refresh the sign-in");
        }
        return token;
    }

    private static String blank(String value) {
        return value == null ? "" : value.trim();
    }
}
