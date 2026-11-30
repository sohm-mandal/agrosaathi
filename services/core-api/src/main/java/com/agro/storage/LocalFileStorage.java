package com.agro.storage;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import java.util.regex.Pattern;

public class LocalFileStorage implements FileStorage {

    private static final Pattern KEY = Pattern.compile("^[a-z0-9-]+/[0-9a-f-]{36}\\.[a-z0-9]+$");

    private final Path root;

    public LocalFileStorage(Path root) {
        this.root = root;
    }

    @Override
    public String save(String folder, String extension, byte[] data) {
        String key = folder + "/" + UUID.randomUUID() + "." + extension;
        Path path = resolve(key);
        try {
            Files.createDirectories(path.getParent());
            Files.write(path, data);
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not store the file", exception);
        }
        return key;
    }

    @Override
    public InputStream open(String key) {
        try {
            return Files.newInputStream(resolve(key));
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not read the file", exception);
        }
    }

    @Override
    public void delete(String key) {
        if (key == null || key.isBlank()) {
            return;
        }
        try {
            Files.deleteIfExists(resolve(key));
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not delete the file", exception);
        }
    }

    private Path resolve(String key) {
        if (key == null || !KEY.matcher(key).matches()) {
            throw new InvalidFileException("The stored file key is not valid");
        }
        Path path = root.resolve(key).normalize();
        if (!path.startsWith(root.normalize())) {
            throw new InvalidFileException("The stored file key is not valid");
        }
        return path;
    }
}
