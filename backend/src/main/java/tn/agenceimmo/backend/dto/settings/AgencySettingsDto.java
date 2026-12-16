package tn.agenceimmo.backend.dto.settings;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record AgencySettingsDto(
        @NotBlank(message = "Le nom de l'agence est obligatoire")
        @Size(max = 160, message = "Le nom ne peut pas depasser 160 caracteres")
        String agencyName,

        @Size(max = 200, message = "Le slogan ne peut pas depasser 200 caracteres")
        String slogan,

        @Size(max = 40, message = "Le telephone ne peut pas depasser 40 caracteres")
        String phone,

        @Size(max = 40, message = "Le numero WhatsApp ne peut pas depasser 40 caracteres")
        String whatsapp,

        @Email(message = "Format d'email invalide")
        @Size(max = 160, message = "L'email ne peut pas depasser 160 caracteres")
        String email,

        @Size(max = 255, message = "L'adresse ne peut pas depasser 255 caracteres")
        String address,

        @Size(max = 100, message = "La ville ne peut pas depasser 100 caracteres")
        String city,

        @Size(max = 200, message = "Les horaires ne peuvent pas depasser 200 caracteres")
        String hours,

        @Size(max = 5000, message = "Le texte de presentation est trop long")
        String aboutText,

        @Size(max = 500, message = "L'URL du logo est trop longue")
        String logoUrl,

        @Size(max = 500, message = "L'URL Facebook est trop longue")
        String facebookUrl,

        @Size(max = 500, message = "L'URL Instagram est trop longue")
        String instagramUrl,

        Double latitude,

        Double longitude,

        Instant updatedAt
) {
}
