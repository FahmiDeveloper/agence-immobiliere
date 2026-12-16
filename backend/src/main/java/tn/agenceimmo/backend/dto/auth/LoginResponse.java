package tn.agenceimmo.backend.dto.auth;

public record LoginResponse(
        String token,
        String tokenType,
        long expiresInSeconds,
        UserDto user
) {
}
