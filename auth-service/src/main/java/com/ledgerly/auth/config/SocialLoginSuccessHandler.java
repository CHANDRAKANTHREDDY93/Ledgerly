package com.ledgerly.auth.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Value;

import com.ledgerly.auth.dto.AuthResponse;
import com.ledgerly.auth.service.AuthService;

@Component
@RequiredArgsConstructor
public class SocialLoginSuccessHandler implements AuthenticationSuccessHandler {


    private record Pending(Object auth, Instant expires) {}

    // In memory: use Redis or a table if you run more than one instance.
    private final Map<String, Pending> codes = new ConcurrentHashMap<>();
    private final AuthService authService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        var token = (OAuth2AuthenticationToken) authentication;
        var user = (OidcUser) token.getPrincipal();

        boolean verified = "true".equals(String.valueOf(user.getClaims().get("email_verified")));
        if (user.getEmail() == null || !verified) {
            response.sendRedirect(frontendUrl + "/login?error=sso");
            return;
        }

        AuthResponse auth;
        try {
            auth = authService.loginOrSignUp(token.getAuthorizedClientRegistrationId(),
                    user.getSubject(), user.getEmail(), user.getFullName());
        } catch (ResponseStatusException e) {
            response.sendRedirect(frontendUrl + "/login?error=use_password");
            return;
        }

        // A one-time code keeps your JWT out of the URL and browser history.
        codes.values().removeIf(p -> p.expires().isBefore(Instant.now()));
        String code = UUID.randomUUID().toString();
        codes.put(code, new Pending(auth, Instant.now().plusSeconds(60)));

        var session = request.getSession(false);
        if (session != null) session.invalidate();
        response.sendRedirect(frontendUrl + "/oauth/callback?code=" + code);
    }

    public Object redeem(String code) {
        Pending p = codes.remove(code);
        return p == null || p.expires().isBefore(Instant.now()) ? null : p.auth();
    }
}
