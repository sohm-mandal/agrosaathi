package com.agro.storage;

import java.io.InputStream;

public interface FileStorage {

    String save(String folder, String extension, byte[] data);

    InputStream open(String key);

    void delete(String key);
}
