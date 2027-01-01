package com.autosphere.api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Equivalent of json-server's built-in CORS defaults: the React dev server
 * (http://localhost:3000) needs to be allowed to call this API on a
 * different port (8080), including sending the Authorization header.
 *
 * app.cors.allowed-origins can be overridden in application.properties /
 * an environment variable for deployment to a real domain.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final String[] allowedOrigins;

    public CorsConfig(org.springframework.core.env.Environment env) {
        String configured = env.getProperty("app.cors.allowed-origins", "http://localhost:3000");
        this.allowedOrigins = configured.split(",");
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("X-Total-Count")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
