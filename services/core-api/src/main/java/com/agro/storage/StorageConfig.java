package com.agro.storage;

import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StorageConfig {

    @Bean
    public FileStorage fileStorage(@Value("${agro.storage.dir}") String dir) {
        return new LocalFileStorage(Path.of(dir));
    }
}
