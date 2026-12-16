package tn.agenceimmo.backend.dto.auth;

import java.time.Instant;

public record UserDto(
        Long id,
        String fullName,
        String email,
        String role,
        Instant createdAt
) {
}
