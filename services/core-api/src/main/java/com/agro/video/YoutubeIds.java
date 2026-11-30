package com.agro.video;

import com.agro.shared.api.InvalidRequestException;
import java.net.URI;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class YoutubeIds {

    private static final Pattern ID = Pattern.compile("^[A-Za-z0-9_-]{11}$");
    private static final Pattern PATH_ID = Pattern.compile("/(?:embed|shorts)/([A-Za-z0-9_-]{11})");

    private YoutubeIds() {
    }

    public static String parse(String raw) {
        String value = raw == null ? "" : raw.trim();
        if (ID.matcher(value).matches()) {
            return value;
        }
        try {
            URI uri = URI.create(value);
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
            if (host.equals("youtu.be") || host.endsWith(".youtu.be")) {
                String id = uri.getPath() == null ? "" : uri.getPath().replace("/", "");
                if (ID.matcher(id).matches()) {
                    return id;
                }
            }
            if (host.equals("youtube.com") || host.endsWith(".youtube.com")) {
                String query = uri.getRawQuery() == null ? "" : uri.getRawQuery();
                for (String part : query.split("&")) {
                    if (part.startsWith("v=")) {
                        String id = part.substring(2);
                        if (ID.matcher(id).matches()) {
                            return id;
                        }
                    }
                }
                Matcher matcher = PATH_ID.matcher(uri.getPath() == null ? "" : uri.getPath());
                if (matcher.find()) {
                    return matcher.group(1);
                }
            }
        } catch (IllegalArgumentException ignored) {
            // Fall through to the same error as an unknown link.
        }
        throw new InvalidRequestException("That is not a YouTube link");
    }
}
