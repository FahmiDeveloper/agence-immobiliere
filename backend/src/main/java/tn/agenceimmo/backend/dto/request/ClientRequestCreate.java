package tn.agenceimmo.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ClientRequestCreate(
        Long propertyId,

        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 120, message = "Le nom ne peut pas depasser 120 caracteres")
        String fullName,

        @NotBlank(message = "Le téléphone est obligatoire")
        @Pattern(regexp = "^[+0-9][0-9 ()-]{5,29}$", message = "Numéro de téléphone invalide")
        String phone,

        @NotBlank(message = "Le message est obligatoire")
        @Size(min = 5, max = 2000, message = "Le message doit contenir entre 5 et 2000 caracteres")
        String message
) {
}
