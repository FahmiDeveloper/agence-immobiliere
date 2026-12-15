package tn.agenceimmo.backend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import tn.agenceimmo.backend.model.*;
import tn.agenceimmo.backend.model.Enums.*;

/** DTOs d'entree/sortie de l'API (records valides). */
public final class ApiDtos {
    private ApiDtos() {}
    public static final int MAX_PHOTOS = 15;

    public record AgenceDto(Long id, String nomAgence, String ville, String slogan, String telephone,
        String whatsapp, String email, String adresse, String horaires, String aPropos,
        String mapsQuery, String logoUrl, String facebookUrl, String instagramUrl) {
        public static AgenceDto of(AgencySettings s) {
            return new AgenceDto(s.getId(), s.getNomAgence(), s.getVille(), s.getSlogan(), s.getTelephone(),
                s.getWhatsapp(), s.getEmail(), s.getAdresse(), s.getHoraires(), s.getAPropos(),
                s.getMapsQuery(), s.getLogoUrl(), s.getFacebookUrl(), s.getInstagramUrl());
        }
    }
    public record AgenceRequest(String nomAgence, String ville, String slogan, String telephone, String whatsapp,
        String email, String adresse, String horaires, String aPropos, String mapsQuery,
        String logoUrl, String facebookUrl, String instagramUrl) {}

    public record PhotoDto(Long id, String imageUrl, int ordre, boolean principale) {
        public static PhotoDto of(PhotoBien p) { return new PhotoDto(p.getId(), p.getImageUrl(), p.getOrdre(), p.isPrincipale()); }
    }

    public record BienDto(Long id, String reference, String titre, TypeOffre typeOffre, TypeBien typeBien,
        BigDecimal prix, String ville, String quartier, Integer surface, Integer nbPieces, Integer chambres,
        Integer sallesDeBain, String etage, String equipements, String description, StatutBien statut,
        boolean visible, boolean aLaUne, long vues, String photoPrincipaleUrl, List<PhotoDto> photos,
        OffsetDateTime createdAt) {
        public static BienDto of(Bien b) {
            return new BienDto(b.getId(), b.getReference(), b.getTitre(), b.getTypeOffre(), b.getTypeBien(),
                b.getPrix(), b.getVille(), b.getQuartier(), b.getSurface(), b.getNbPieces(), b.getChambres(),
                b.getSallesDeBain(), b.getEtage(), b.getEquipements(), b.getDescription(), b.getStatut(),
                b.isVisible(), b.isALaUne(), b.getVues(), b.photoPrincipaleUrl(),
                b.getPhotos().stream().map(PhotoDto::of).toList(), b.getCreatedAt());
        }
    }

    public record BienRequest(
        String reference,
        @NotBlank(message = "Titre obligatoire") @Size(max = 220) String titre,
        @NotNull TypeOffre typeOffre,
        @NotNull TypeBien typeBien,
        @NotNull @DecimalMin(value = "0", inclusive = false, message = "Prix invalide") BigDecimal prix,
        String ville, String quartier, Integer surface, Integer nbPieces, Integer chambres,
        Integer sallesDeBain, String etage, String equipements, String description,
        StatutBien statut, boolean visible, boolean aLaUne) {}

    public record PhotoRequest(@NotBlank(message = "URL de photo obligatoire") String imageUrl) {}
    public record PhotoOrderRequest(@NotNull List<Long> orderedIds, Long principaleId) {}
    public record StatutBienRequest(@NotNull StatutBien statut) {}
    public record FlagsRequest(Boolean visible, Boolean aLaUne) {}

    public record DemandeDto(Long id, String nom, String telephone, String message, Long bienId,
        String bienTitre, String bienReference, StatutDemande statut, String noteInterne, OffsetDateTime createdAt) {
        public static DemandeDto of(Demande d) {
            return new DemandeDto(d.getId(), d.getNom(), d.getTelephone(), d.getMessage(),
                d.getBien() != null ? d.getBien().getId() : null,
                d.getBienTitre() != null ? d.getBienTitre() : (d.getBien() != null ? d.getBien().getTitre() : null),
                d.getBienReference() != null ? d.getBienReference() : (d.getBien() != null ? d.getBien().getReference() : null),
                d.getStatut(), d.getNoteInterne(), d.getCreatedAt());
        }
    }
    public record DemandeRequest(
        @NotBlank(message = "Nom obligatoire") @Size(max = 160) String nom,
        @NotBlank(message = "Telephone obligatoire")
        @Pattern(regexp = "^[+0-9][0-9\\s().-]{6,19}$", message = "Telephone invalide") String telephone,
        @Size(max = 2000) String message,
        Long bienId, String bienReference) {}
    public record StatutDemandeRequest(@NotNull StatutDemande statut, String noteInterne) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record AuthResponse(String token, UserDto user) {}
    public record UserDto(Long id, String nom, String email, Role role, boolean actif) {
        public static UserDto of(AppUser u) { return new UserDto(u.getId(), u.getNom(), u.getEmail(), u.getRole(), u.isActif()); }
    }
    public record UserRequest(@NotBlank String nom, @NotBlank @Email String email, @NotBlank @Size(min = 6) String password,
        @NotNull Role role) {}
    public record UserUpdateRequest(String nom, String email, String password, Role role, Boolean actif) {}

    public record DashboardDto(long biensDisponibles, long biensReserves, long biensVendus, long biensLoues,
        long biensBrouillons, long biensTotal, long demandesNouvelles, long demandesTotal,
        List<BienDto> biensPlusConsultes, List<DemandeDto> dernieresDemandes) {}
}
