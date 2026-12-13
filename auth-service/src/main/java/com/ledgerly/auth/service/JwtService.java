package com.ledgerly.auth.service;


import org.springframework.stereotype.Service; 
import javax.crypto.SecretKey;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;

import com.ledgerly.auth.model.User;
import java.util.Date;

@Service
public class JwtService {
	
	private final SecretKey key;
	private final long accessMinutes;
	private final long refreshDays;
	
	public JwtService(@Value("${ledgerly.jwt.secret}") String secret,
			@Value("${ledgerly.jwt.access-minutes}") long accessMinutes,
			@Value("${ledgerly.jwt.refresh-days}") long refreshDays) {
		this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
		this.accessMinutes = accessMinutes;
		this.refreshDays = refreshDays;
	}
	
	public String accessToken(User user) {
		return build(user, accessMinutes * 60_000, "access");
	}
	
	public String refreshToken(User user) {
		return build(user, refreshDays * 86_400_000, "refresh");
	}
	
	private String build(User user, long ttlMs, String type) {
		Instant now = Instant.now();
		
		return Jwts.builder()
				.subject(String.valueOf(user.getId()))
				.claim("email", user.getEmail())
				.claim("type", type)
				.issuedAt(Date.from(now))
				.expiration(Date.from(now.plusMillis(ttlMs)))
				.signWith(key)
				.compact();
	}
	
	public Claims parse(String token) {
		return Jwts.parser().verifyWith(key)
				.build()
				.parseSignedClaims(token)
				.getPayload();
	}
}
