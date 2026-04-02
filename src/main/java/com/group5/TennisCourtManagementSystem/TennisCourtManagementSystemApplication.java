package com.group5.TennisCourtManagementSystem;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TennisCourtManagementSystemApplication {

	public static void main(String[] args) {
		SpringApplication.run(TennisCourtManagementSystemApplication.class, args);
	}

}
