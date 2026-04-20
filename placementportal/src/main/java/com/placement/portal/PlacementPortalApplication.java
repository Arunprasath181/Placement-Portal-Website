package com.placement.portal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableAsync
public class PlacementPortalApplication {
    public static void main(String[] args) {
        SpringApplication.run(PlacementPortalApplication.class, args);
    }
}
