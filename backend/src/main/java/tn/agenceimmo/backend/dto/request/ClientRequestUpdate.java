package tn.agenceimmo.backend.dto.request;

import jakarta.validation.constraints.Size;
import tn.agenceimmo.backend.domain.RequestStatus;

public record ClientRequestUpdate(
        RequestStatus status,

        @Size(max = 500, message = "La note privee ne peut pas depasser 500 caracteres")
        String privateNote
) {
}
