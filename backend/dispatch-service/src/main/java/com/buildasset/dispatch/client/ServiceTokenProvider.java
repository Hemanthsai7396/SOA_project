package com.buildasset.dispatch.client;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Generates short-lived internal service JWTs for service-to-service calls
 * (e.g. to Rental Service and Equipment Service) using the shared JWT secret.
 * Replaces the previous dependency on SERVICE_CLIENT_PASSWORD and contractor login.
 */
@Component
public class ServiceTokenProvider {

    private static final long TOKEN_VALIDITY_MS = 10 * 60 * 1000L; // 10 minutes (short-lived 5-15 min)
    private static final long EXPIRATION_BUFFER_MS = 60 * 1000L;   // 1 minute refresh buffer

    private final SecretKey signingKey;
    private volatile String cachedToken;
    private volatile long expiresAtMs;

    public ServiceTokenProvider(@Value("${jwt.secret}") String secret) {
        // HS256 requires a key of at least 32 bytes - matches JwtService and other services
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String getToken() {
        long now = System.currentTimeMillis();
        String token = cachedToken;
        if (token != null && now < (expiresAtMs - EXPIRATION_BUFFER_MS)) {
            return token;
        }
        return generateToken();
    }

    public synchronized void invalidate() {
        cachedToken = null;
        expiresAtMs = 0;
    }

    private synchronized String generateToken() {
        long now = System.currentTimeMillis();
        if (cachedToken != null && now < (expiresAtMs - EXPIRATION_BUFFER_MS)) {
            return cachedToken;
        }
        Date issuedAt = new Date(now);
        Date expiration = new Date(now + TOKEN_VALIDITY_MS);
        String token = Jwts.builder()
                .subject("dispatch-service")
                .claim("role", "ADMIN")
                .issuedAt(issuedAt)
                .expiration(expiration)
                .signWith(signingKey)
                .compact();
        this.cachedToken = token;
        this.expiresAtMs = expiration.getTime();
        return token;
    }
}