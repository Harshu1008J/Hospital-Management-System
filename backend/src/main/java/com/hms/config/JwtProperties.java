package com.hms.config;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.Base64;

@Validated
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
        @NotBlank String secret,
        @Positive long accessExpirationMs,
        @Positive long refreshExpirationMs) {

    @AssertTrue(message = "app.jwt.secret must be Base64 encoded and contain at least 32 bytes")
    public boolean isSecretAtLeast256Bits() {
        if (secret == null || secret.isBlank()) {
            return false;
        }

        try {
            return Base64.getDecoder().decode(secret).length >= 32;
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }
}
