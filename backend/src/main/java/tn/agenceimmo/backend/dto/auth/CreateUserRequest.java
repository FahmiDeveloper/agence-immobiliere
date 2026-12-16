package tn.agenceimmo.backend.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank(message = "Le nom complet est obligatoire")
        @Size(max = 120, message = "Le nom ne peut pas depasser 120 caracteres")
        String fullName,

        @NotBlank(message = "L'e-mail est obligatoire")
        @Email(message = "Format d'email invalide")
        @Size(max = 160, message = "L'email ne peut pas depasser 160 caracteres")
        String email,

        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 8, max = 72, message = "Le mot de passe doit contenir entre 8 et 72 caracteres")
        String password
) {
}
