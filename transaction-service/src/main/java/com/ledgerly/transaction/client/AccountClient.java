package com.ledgerly.transaction.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Value;

import java.math.BigDecimal;
import java.util.Map;

@Component
public class AccountClient {
	
	private final RestClient restClient;
	
	public AccountClient(@Value("${ledgerly.account-service.url}") String baseUrl) {
		this.restClient = RestClient.builder().baseUrl(baseUrl).build();
	}
	
	public void debit(Long userId, Long accountId, BigDecimal amount) {
		post(userId, accountId, "debit", amount);
	}
	
	public void credit(Long userId, Long accountId, BigDecimal amount) {
		post(userId, accountId, "credit", amount);
	}
	
	public void post(Long userId, Long accountId, String action, BigDecimal amount) {
		restClient.post()
			.uri("/api/accounts/{id}/" + action, accountId)
			.header("X-User-Id", String.valueOf(userId))
			.contentType(MediaType.APPLICATION_JSON)
			.body(Map.of("amount", amount))
			.retrieve()
			.toBodilessEntity();
	}
}