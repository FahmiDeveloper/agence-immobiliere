package tn.agenceimmo.backend.dto.property;

import tn.agenceimmo.backend.domain.OfferType;
import tn.agenceimmo.backend.domain.PropertyStatus;
import tn.agenceimmo.backend.domain.PropertyType;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record PropertyAdminDto(
        Long id,
        String reference,
        String title,
        String description,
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
        String address,
        Double latitude,
        Double longitude,
        List<String> features,
        List<PropertyImageDto> images,
        boolean published,
        boolean hidden,
        boolean featured,
        long viewCount,
        Instant createdAt,
        Instant updatedAt
) {
}
