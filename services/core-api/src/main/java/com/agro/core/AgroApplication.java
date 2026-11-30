package com.agro.core;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.agro")
@EnableJpaRepositories(basePackages = "com.agro")
@EntityScan(basePackages = "com.agro")
public class AgroApplication {

    public static void main(String[] args) {
        SpringApplication.run(AgroApplication.class, args);
    }
}
