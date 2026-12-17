package com.ledgerly.auth.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import io.jsonwebtoken.Claims;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.ledgerly.auth.config.SocialLoginSuccessHandler;
import com.ledgerly.auth.dto.AuthResponse;
import com.ledgerly.auth.dto.RegisterRequest;
import com.ledgerly.auth.service.AuthService;
import com.ledgerly.auth.service.JwtService;
import com.ledgerly.auth.dto.LoginRequest;
import com.ledgerly.auth.dto.RefreshRequest;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Auth")
public class AuthController {
	
	private final AuthService authService;
	private final JwtService jwtService;
	private final SocialLoginSuccessHandler handler;

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
		return authService.register(request);
	}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest request) {
		return authService.login(request);
	}

	@PostMapping("/refresh")
	public AuthResponse refresh(@Valid @RequestBody RefreshRequest request) {
		return authService.refresh(request);
	}

	@GetMapping("/me")
	public Map<String, Object> me(@RequestHeader("Authorization") String auth) {
		Claims claims = jwtService.parse(auth.replace("Bearer ", ""));
		return Map.of("userId", claims.getSubject(), "email", claims.get("email"));
	}

	@PostMapping("/api/auth/oauth/exchange")
    public ResponseEntity<Object> exchange(@RequestParam String code) {
        Object auth = handler.redeem(code);
        return auth == null ? ResponseEntity.status(401).build() : ResponseEntity.ok(auth);
    }
	
}
