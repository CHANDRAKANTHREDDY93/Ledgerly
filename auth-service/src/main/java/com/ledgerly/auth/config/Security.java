package com.ledgerly.auth.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.core.endpoint.OAuth2ParameterNames;
import org.springframework.security.oauth2.core.oidc.endpoint.OidcParameterNames;
import org.springframework.security.web.SecurityFilterChain;
import lombok.RequiredArgsConstructor;
import static org.springframework.security.config.http.SessionCreationPolicy.IF_REQUIRED;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.Set;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class Security {

        private static final Logger log = LoggerFactory.getLogger(Security.class);

        @Value("${app.frontend-url:http://localhost:5173}")
        private String frontendUrl;

        @Value("${app.oauth.providers-without-nonce:}")
        private Set<String> providersWithoutNonce;

        @Bean
        PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        SecurityFilterChain chain(HttpSecurity http,
                                ClientRegistrationRepository clients,
                                SocialLoginSuccessHandler successHandler) throws Exception {
                return http
                        .csrf(csrf -> csrf.disable())
                        .sessionManagement(s -> s.sessionCreationPolicy(IF_REQUIRED))
                        .authorizeHttpRequests(a -> a
                                .requestMatchers("/api/auth/**", "/actuator/health",
                                        "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                                .anyRequest().authenticated())
                        .oauth2Login(oauth -> oauth
                                .authorizationEndpoint(a -> a.authorizationRequestResolver(resolver(clients)))
                                .redirectionEndpoint(r -> r.baseUri("/api/auth/oauth2/callback/*"))
                                .successHandler(successHandler)
                                .failureHandler((req, res, ex) -> {
                                log.warn("Social login failed", ex);
                                res.sendRedirect(frontendUrl + "/login?error=sso");
                                }))
                        .build();
        }

        private OAuth2AuthorizationRequestResolver resolver(ClientRegistrationRepository clients) {
                var resolver = new DefaultOAuth2AuthorizationRequestResolver(
                        clients, "/api/auth/oauth2/authorization");

                resolver.setAuthorizationRequestCustomizer(b -> b.attributes(attrs -> {
                String provider = (String) attrs.get(OAuth2ParameterNames.REGISTRATION_ID);
                if (providersWithoutNonce.contains(provider)) {
                        attrs.remove(OidcParameterNames.NONCE);
                        b.additionalParameters(p -> p.remove(OidcParameterNames.NONCE));
                }
                }));
                return resolver;
        }
}