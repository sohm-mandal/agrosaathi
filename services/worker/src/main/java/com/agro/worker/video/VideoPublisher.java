package com.agro.worker.video;

public interface VideoPublisher {

    PublishedVideo publish(String title, String description, byte[] mp4);
}
