package tn.agenceimmo.backend.controller;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tn.agenceimmo.backend.dto.ApiDtos.*;
import tn.agenceimmo.backend.model.Bien;
import tn.agenceimmo.backend.model.Demande;
import tn.agenceimmo.backend.model.Enums.*;
import tn.agenceimmo.backend.repository.*;

@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final SettingsRepository settings;
    private final BienRepository biens;
    private final DemandeRepository demandes;

    public PublicController(SettingsRepository settings, BienRepository biens, DemandeRepository demandes) {
        this.settings = settings; this.biens = biens; this.demandes = demandes;
    }

    @GetMapping("/agence")
    AgenceDto agence() {
        return settings.findAll().stream().findFirst().map(AgenceDto::of)
            .orElseThrow(() -> new ApiException.NotFound("Parametres de l'agence introuvables"));
    }

    private Sort sortFor(TriBien tri) {
        return switch (tri == null ? TriBien.NOUVEAUTE : tri) {
            case PRIX_ASC -> Sort.by(Sort.Direction.ASC, "prix");
            case PRIX_DESC -> Sort.by(Sort.Direction.DESC, "prix");
            case SURFACE_DESC -> Sort.by(Sort.Direction.DESC, "surface");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    /** Liste publique filtree (vente/loué exclus) et triee. */
    @GetMapping("/biens")
    List<BienDto> biens(@RequestParam(required = false) TypeOffre typeOffre,
                        @RequestParam(required = false) TypeBien typeBien,
                        @RequestParam(required = false) String ville,
                        @RequestParam(required = false) BigDecimal prixMin,
                        @RequestParam(required = false) BigDecimal prixMax,
                        @RequestParam(required = false) Integer piecesMin,
                        @RequestParam(required = false) String q,
                        @RequestParam(required = false) TriBien tri,
                        @RequestParam(required = false) Boolean aLaUne) {
        var list = biens.findPublic(typeOffre, typeBien,
            (ville == null || ville.isBlank()) ? null : ville.trim(),
            prixMin, prixMax, piecesMin,
            (q == null || q.isBlank()) ? null : q.trim(),
            PageRequest.of(0, 200, sortFor(tri)));
        if (Boolean.TRUE.equals(aLaUne)) list = list.stream().filter(Bien::isALaUne).toList();
        return list.stream().map(BienDto::of).toList();
    }

    @GetMapping("/villes")
    List<String> villes() { return biens.findDistinctVilles(); }

    /** Fiche d'un bien visible (vendu/loué reste accessible via les liens deja partages). */
    @GetMapping("/biens/{reference}")
    @Transactional
    BienDto bienDetail(@PathVariable String reference) {
        Bien b = biens.findByReference(reference).filter(Bien::isVisible)
            .orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        b.setVues(b.getVues() + 1); // statistique "biens les plus consultes"
        return BienDto.of(b);
    }

    @GetMapping("/biens/{reference}/similaires")
    List<BienDto> similaires(@PathVariable String reference) {
        Bien b = biens.findByReference(reference).orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        return biens.findSimilaires(b.getId(), b.getTypeBien(), b.getVille() == null ? "" : b.getVille(),
            PageRequest.of(0, 3)).stream().map(BienDto::of).toList();
    }

    /** Formulaire de demande (fiche bien ou page contact) -> arrive dans l'administration. */
    @PostMapping("/demandes")
    DemandeDto createDemande(@Valid @RequestBody DemandeRequest req) {
        Demande d = new Demande();
        d.setNom(req.nom().trim());
        d.setTelephone(req.telephone().trim());
        d.setMessage(req.message());
        d.setStatut(StatutDemande.NOUVELLE);
        Bien bien = null;
        if (req.bienId() != null) bien = biens.findById(req.bienId()).orElse(null);
        if (bien == null && req.bienReference() != null && !req.bienReference().isBlank())
            bien = biens.findByReference(req.bienReference().trim()).orElse(null);
        if (bien != null) {
            d.setBien(bien);
            d.setBienTitre(bien.getTitre());
            d.setBienReference(bien.getReference());
        }
        return DemandeDto.of(demandes.save(d));
    }
}
