package tn.agenceimmo.backend.dto.property;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tn.agenceimmo.backend.domain.OfferType;
import tn.agenceimmo.backend.domain.PropertyStatus;
import tn.agenceimmo.backend.domain.PropertyType;

import java.math.BigDecimal;
import java.util.List;

public record PropertyRequest(
        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 180, message = "Le titre ne peut pas depasser 180 caracteres")
        String title,

        @NotBlank(message = "La description est obligatoire")
        @Size(max = 10000, message = "La description est trop longue")
        String description,

        @NotNull(message = "Le type d'offre est obligatoire")
        OfferType offerType,

        @NotNull(message = "Le type de bien est obligatoire")
        PropertyType propertyType,

        PropertyStatus status,

        @NotNull(message = "Le prix est obligatoire")
        @DecimalMin(value = "0.0", message = "Le prix doit etre positif")
        @Digits(integer = 12, fraction = 2, message = "Format de prix invalide")
        BigDecimal price,

        @Min(value = 0, message = "La surface doit etre positive")
        Integer area,

        @Min(value = 0, message = "Le nombre de pieces doit etre positif")
        Integer rooms,

        @Min(value = 0, message = "Le nombre de chambres doit etre positif")
        Integer bedrooms,

        @Min(value = 0, message = "Le nombre de salles de bain doit etre positif")
        Integer bathrooms,

        @NotBlank(message = "La ville est obligatoire")
        @Size(max = 100, message = "La ville ne peut pas depasser 100 caracteres")
        String city,

        @Size(max = 120, message = "Le quartier ne peut pas depasser 120 caracteres")
        String neighborhood,

        @Size(max = 255, message = "L'adresse ne peut pas depasser 255 caracteres")
        String address,

        @DecimalMin(value = "-90.0", message = "Latitude invalide")
        @DecimalMax(value = "90.0", message = "Latitude invalide")
        Double latitude,

        @DecimalMin(value = "-180.0", message = "Longitude invalide")
        @DecimalMax(value = "180.0", message = "Longitude invalide")
        Double longitude,

        List<String> features,

        boolean published,

        boolean hidden,

        boolean featured
) {
}
