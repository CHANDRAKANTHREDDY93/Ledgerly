package com.ledgerly.auth.service;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import io.jsonwebtoken.Claims;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

import org.springframework.http.HttpStatus;
import lombok.RequiredArgsConstructor;

import com.ledgerly.auth.repository.UserRepository;
import com.ledgerly.auth.dto.*;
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

	public AuthResponse loginOrSignUp(String provider, String providerId, String email, String name) {
		String authProvider = provider.toUpperCase(Locale.ROOT); // GOOGLE, LINKEDIN

		User user = repo.findByAuthProviderAndProviderId(authProvider, providerId)
				.or(() -> repo.findByEmail(email).map(existing -> {
					// Local signup doesn't verify email, so don't link automatically
					if ("LOCAL".equals(existing.getAuthProvider())) {
						throw new ResponseStatusException(HttpStatus.CONFLICT,
								"Please sign in with your password");
					}
					return existing; // same verified email, another social provider
				}))
				.orElseGet(() -> repo.save(User.builder()
						.email(email)
						.fullName(name != null ? name : email)
						.authProvider(authProvider)
						.providerId(providerId)
						.build()));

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