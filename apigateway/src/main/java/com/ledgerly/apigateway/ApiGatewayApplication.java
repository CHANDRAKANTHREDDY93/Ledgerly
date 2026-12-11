package com.ledgerly.apigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.RequestMapping;

@SpringBootApplication
class ApiGateWayApplication {

    @RequestMapping("/")
	String home() {
		return "Gateway App";
	}

    public static void main(String[] args) {
        SpringApplication.run(ApiGateWayApplication.class, args);
    }
}