package com.agro.worker.job;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class LocalFiles {

    private final Path root;

    public LocalFiles(@Value("${agro.storage.dir}") String dir) {
        this.root = Path.of(dir);
    }

    public byte[] read(String key) {
        try {
            return Files.readAllBytes(root.resolve(key));
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not read " + key, exception);
        }
    }

    public void write(String key, byte[] data) {
        try {
            Path path = root.resolve(key);
            Files.createDirectories(path.getParent());
            Files.write(path, data);
        } catch (IOException exception) {
            throw new UncheckedIOException(exception);
        }
    }

    public void delete(String key) {
        if (key == null || key.isBlank()) {
            return;
        }
        try {
            Files.deleteIfExists(root.resolve(key));
        } catch (IOException exception) {
            throw new UncheckedIOException(exception);
        }
    }
}
