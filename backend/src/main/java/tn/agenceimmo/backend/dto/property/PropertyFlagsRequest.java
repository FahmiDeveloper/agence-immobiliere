package tn.agenceimmo.backend.dto.property;

public record PropertyFlagsRequest(
        Boolean published,
        Boolean hidden,
        Boolean featured
) {
}
