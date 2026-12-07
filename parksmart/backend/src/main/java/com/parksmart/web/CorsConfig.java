package com.parksmart.web;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
import java.util.stream.Stream;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Value("${app.cors.allowed-origins}")
    private String[] origins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        String[] patterns = Stream.concat(Stream.of(origins),
                Stream.of("http://localhost:*", "http://127.0.0.1:*", "https://*.vercel.app"))
                .toArray(String[]::new);
        registry.addMapping("/**")
                .allowedOriginPatterns(patterns)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "OPTIONS")
                .allowedHeaders("*");
    }
}