package com.ledgerly.auth.service;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import io.jsonwebtoken.Claims;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import lombok.RequiredArgsConstructor;

import com.ledgerly.auth.repository.UserRepository;
import com.ledgerly.auth.service.JwtService;
import com.ledgerly.auth.dto.AuthResponse;
import com.ledgerly.auth.dto.RegisterRequest;
import com.ledgerly.auth.dto.LoginRequest;
import com.ledgerly.auth.dto.RefreshRequest;
import com.ledgerly.auth.model.User;

@Service
@RequiredArgsConstructor
public class AuthService {
	private final UserRepository repo;
	private final PasswordEncoder encoder;
	private final JwtService jwtService;
	
	
	public AuthResponse register(RegisterRequest request) {
		if (repo.existsByEmail(request.email())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered!! Please signin to continue");
		}
		User user = repo.save(User.builder()
				.email(request.email())
				.passwordHash(encoder.encode(request.password()))
				.fullName(request.fullName()).build());
		return respond(user);
	}
	
	public AuthResponse login(LoginRequest request) {
		User user = repo
					.findByEmail(request.email())
					.filter(usr -> encoder.matches(request.password(), usr.getPasswordHash()))
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
		return respond(user);
	}
	
	public AuthResponse refresh(RefreshRequest request) {
		Claims claims = jwtService.parse(request.refreshToken());
		if (!"refresh".equals(claims.get("type", String.class))) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not a valid refresh token");
		}
		User user = repo
					.findById(Long.valueOf(claims.getSubject()))
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

		return respond(user);
	}
	
	private AuthResponse respond(User user) {
		return new AuthResponse(jwtService.accessToken(user), jwtService.refreshToken(user), user.getId(), user.getEmail(), user.getFullName());
	}
}