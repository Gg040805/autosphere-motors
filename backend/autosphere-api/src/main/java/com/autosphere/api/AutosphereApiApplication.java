package com.autosphere.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point. Running this class starts an embedded Apache Tomcat server
 * (provided by spring-boot-starter-web) that serves the REST API previously
 * provided by server/server.js (json-server + custom Express routes).
 */
@SpringBootApplication
public class AutosphereApiApplication {
    public static void main(String[] args) {
        SpringApplication.run(AutosphereApiApplication.class, args);
    }
}
