package com.ledgerly.auth.component;

import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
import lombok.RequiredArgsConstructor;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import java.io.IOException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;

import com.ledgerly.auth.repository.UserRepository;
import com.ledgerly.auth.service.JwtService;
import com.ledgerly.auth.model.User;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;   // VERIFY your repo type
    private final JwtService jwtService;   // VERIFY your issuer type

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest req,
            HttpServletResponse res, Authentication auth) throws IOException {
        var oidc = (OidcUser) auth.getPrincipal();
        String provider = ((OAuth2AuthenticationToken) auth)
                .getAuthorizedClientRegistrationId().toUpperCase();  // "google" | "linkedin"
        String providerId = oidc.getSubject(); 
        String email = oidc.getEmail();
        boolean emailVerified = Boolean.TRUE.equals(oidc.getEmailVerified());

        User user = userRepository
            .findByAuthProviderAndProviderId(provider, providerId)
            .orElseGet(() -> {
                if (emailVerified) {
                    var existing = userRepository.findByEmail(email);
                    if (existing.isPresent()) {
                        User u = existing.get();
                        u.setAuthProvider(provider);
                        u.setProviderId(providerId);
                        return userRepository.save(u);
                    }
                }
                User u = new User();
                u.setEmail(email);
                u.setFullName(oidc.getFullName());
                u.setAuthProvider(provider);
                u.setProviderId(providerId);
                return userRepository.save(u);
            });

        String access  = jwtService.accessToken(user); 
        String refresh = jwtService.refreshToken(user);
        // Fragment (#), not query (?): fragments are not sent to servers or written to access logs.
        res.sendRedirect(frontendUrl + "/auth/callback#accessToken=" + access
                + "&refreshToken=" + refresh);
    }
}