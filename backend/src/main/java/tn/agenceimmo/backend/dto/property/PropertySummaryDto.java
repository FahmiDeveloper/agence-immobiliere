package tn.agenceimmo.backend.dto.property;

import tn.agenceimmo.backend.domain.OfferType;
import tn.agenceimmo.backend.domain.PropertyStatus;
import tn.agenceimmo.backend.domain.PropertyType;

import java.math.BigDecimal;
import java.time.Instant;

public record PropertySummaryDto(
        Long id,
        String reference,
        String title,
        OfferType offerType,
        PropertyType propertyType,
        PropertyStatus status,
        BigDecimal price,
        Integer area,
        Integer rooms,
        Integer bedrooms,
        Integer bathrooms,
        String city,
        String neighborhood,
        String mainImageUrl,
        boolean featured,
        long viewCount,
        Instant createdAt
) {
}
