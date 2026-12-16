package tn.agenceimmo.backend.dto.property;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record ImageOrderRequest(
        @NotEmpty(message = "La liste des images est obligatoire")
        List<@NotNull Long> imageIds
) {
}
