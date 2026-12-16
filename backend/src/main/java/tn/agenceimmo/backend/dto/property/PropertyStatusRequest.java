package tn.agenceimmo.backend.dto.property;

import jakarta.validation.constraints.NotNull;
import tn.agenceimmo.backend.domain.PropertyStatus;

public record PropertyStatusRequest(
        @NotNull(message = "Le statut est obligatoire")
        PropertyStatus status
) {
}
