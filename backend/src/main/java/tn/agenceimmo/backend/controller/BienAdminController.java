package tn.agenceimmo.backend.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tn.agenceimmo.backend.dto.ApiDtos;
import tn.agenceimmo.backend.dto.ApiDtos.*;
import tn.agenceimmo.backend.model.Bien;
import tn.agenceimmo.backend.model.PhotoBien;
import tn.agenceimmo.backend.repository.BienRepository;

/** Gestion des biens et de leurs photos (max 15, photo principale, ordre libre). */
@RestController
@RequestMapping("/api/admin/biens")
public class BienAdminController {
    private final BienRepository biens;

    public BienAdminController(BienRepository biens) { this.biens = biens; }

    @GetMapping
    List<BienDto> all() { return biens.findAllByOrderByCreatedAtDesc().stream().map(BienDto::of).toList(); }

    @GetMapping("/{id}")
    BienDto one(@PathVariable Long id) {
        return BienDto.of(biens.findById(id).orElseThrow(() -> new ApiException.NotFound("Bien introuvable")));
    }

    @PostMapping
    @Transactional
    BienDto create(@Valid @RequestBody BienRequest r) {
        Bien b = new Bien();
        apply(b, r);
        // Reference NOT NULL : valeur provisoire pour le premier INSERT, remplacee par REF-<id> juste apres.
        boolean autoRef = b.getReference() == null || b.getReference().isBlank();
        if (autoRef) b.setReference("TMP-" + java.util.UUID.randomUUID());
        b = biens.save(b);
        if (autoRef) {
            b.setReference(String.format("REF-%04d", b.getId()));
            b = biens.save(b);
        }
        return BienDto.of(b);
    }

    @PutMapping("/{id}")
    @Transactional
    BienDto update(@PathVariable Long id, @Valid @RequestBody BienRequest r) {
        Bien b = biens.findById(id).orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        String oldRef = b.getReference();
        apply(b, r);
        if (b.getReference() == null || b.getReference().isBlank()) b.setReference(oldRef);
        return BienDto.of(biens.save(b));
    }

    private void apply(Bien b, BienRequest r) {
        String ref = r.reference() == null ? null : r.reference().trim();
        if (ref != null && !ref.isBlank()) {
            biens.findByReference(ref).filter(o -> !o.getId().equals(b.getId()))
                .ifPresent(o -> { throw new ApiException.BadRequest("Reference deja utilisee pour un autre bien"); });
            b.setReference(ref);
        } else {
            b.setReference(ref); // genere apres le premier save si creation
        }
        b.setTitre(r.titre()); b.setTypeOffre(r.typeOffre()); b.setTypeBien(r.typeBien());
        b.setPrix(r.prix()); b.setVille(r.ville()); b.setQuartier(r.quartier());
        b.setSurface(r.surface()); b.setNbPieces(r.nbPieces()); b.setChambres(r.chambres());
        b.setSallesDeBain(r.sallesDeBain()); b.setEtage(r.etage());
        b.setEquipements(r.equipements()); b.setDescription(r.description());
        if (r.statut() != null) b.setStatut(r.statut());
        b.setVisible(r.visible()); b.setALaUne(r.aLaUne());
    }

    /** Changement de statut en un clic (disponible / reserve / vendu / loue). */
    @PatchMapping("/{id}/statut")
    BienDto statut(@PathVariable Long id, @Valid @RequestBody StatutBienRequest r) {
        Bien b = biens.findById(id).orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        b.setStatut(r.statut());
        return BienDto.of(biens.save(b));
    }

    /** Masquer/afficher (brouillon) et mettre en avant, sans passer par tout le formulaire. */
    @PatchMapping("/{id}/flags")
    BienDto flags(@PathVariable Long id, @RequestBody FlagsRequest r) {
        Bien b = biens.findById(id).orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        if (r.visible() != null) b.setVisible(r.visible());
        if (r.aLaUne() != null) b.setALaUne(r.aLaUne());
        return BienDto.of(biens.save(b));
    }

    @DeleteMapping("/{id}")
    void delete(@PathVariable Long id) { biens.deleteById(id); }

    // ---------- Photos (max 15 par bien) ----------
    @PostMapping("/{id}/photos")
    @Transactional
    BienDto addPhoto(@PathVariable Long id, @Valid @RequestBody PhotoRequest r) {
        Bien b = biens.findById(id).orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        if (b.getPhotos().size() >= ApiDtos.MAX_PHOTOS)
            throw new ApiException.BadRequest("Maximum " + ApiDtos.MAX_PHOTOS + " photos par bien");
        PhotoBien p = new PhotoBien();
        p.setBien(b);
        p.setImageUrl(r.imageUrl().trim());
        p.setOrdre(b.getPhotos().size());
        p.setPrincipale(b.getPhotos().isEmpty());
        b.getPhotos().add(p);
        return BienDto.of(biens.save(b));
    }

    /** Reordonnancement (glisser-deposer) + choix de la photo principale. */
    @PutMapping("/{id}/photos/order")
    @Transactional
    BienDto reorder(@PathVariable Long id, @Valid @RequestBody PhotoOrderRequest r) {
        Bien b = biens.findById(id).orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        for (int i = 0; i < r.orderedIds().size(); i++) {
            Long pid = r.orderedIds().get(i);
            final int idx = i;
            b.getPhotos().stream().filter(p -> p.getId().equals(pid)).findFirst()
                .ifPresent(p -> {
                    p.setOrdre(idx);
                    p.setPrincipale(r.principaleId() != null && r.principaleId().equals(pid));
                });
        }
        if (r.principaleId() == null && b.getPhotos().stream().noneMatch(PhotoBien::isPrincipale) && !b.getPhotos().isEmpty()) {
            b.getPhotos().get(0).setPrincipale(true);
        }
        return BienDto.of(biens.save(b));
    }

    @DeleteMapping("/{id}/photos/{photoId}")
    @Transactional
    BienDto deletePhoto(@PathVariable Long id, @PathVariable Long photoId) {
        Bien b = biens.findById(id).orElseThrow(() -> new ApiException.NotFound("Bien introuvable"));
        b.getPhotos().removeIf(p -> p.getId().equals(photoId));
        if (!b.getPhotos().isEmpty() && b.getPhotos().stream().noneMatch(PhotoBien::isPrincipale)) {
            b.getPhotos().get(0).setPrincipale(true);
        }
        // Recompacte les ordres apres suppression.
        for (int i = 0; i < b.getPhotos().size(); i++) b.getPhotos().get(i).setOrdre(i);
        return BienDto.of(biens.save(b));
    }
}
