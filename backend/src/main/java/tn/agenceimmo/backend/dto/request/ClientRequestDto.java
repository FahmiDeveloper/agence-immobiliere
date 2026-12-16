package tn.agenceimmo.backend.dto.request;

import tn.agenceimmo.backend.domain.RequestStatus;

import java.time.Instant;

public record ClientRequestDto(
        Long id,
        Long propertyId,
        String propertyTitle,
        String propertyReference,
        String propertyImageUrl,
        String fullName,
        String phone,
        String message,
        RequestStatus status,
        String privateNote,
        Instant createdAt,
        Instant updatedAt
) {
}
