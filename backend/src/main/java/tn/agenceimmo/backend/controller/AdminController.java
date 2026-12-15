package tn.agenceimmo.backend.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tn.agenceimmo.backend.dto.ApiDtos.*;
import tn.agenceimmo.backend.model.*;
import tn.agenceimmo.backend.model.Enums.StatutBien;
import tn.agenceimmo.backend.model.Enums.StatutDemande;
import tn.agenceimmo.backend.repository.*;

/** Administration : tableau de bord, demandes, informations agence, comptes (max 2). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final DemandeRepository demandes;
    private final BienRepository biens;
    private final SettingsRepository settings;
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public AdminController(DemandeRepository demandes, BienRepository biens, SettingsRepository settings,
                           UserRepository users, PasswordEncoder encoder) {
        this.demandes = demandes; this.biens = biens; this.settings = settings;
        this.users = users; this.encoder = encoder;
    }

    // ---------- Tableau de bord ----------
    @GetMapping("/dashboard")
    DashboardDto dashboard() {
        var dernieres = demandes.findAllByOrderByCreatedAtDesc().stream().limit(8).map(DemandeDto::of).toList();
        var top = biens.findTop5ByOrderByVuesDesc().stream().map(BienDto::of).toList();
        return new DashboardDto(
            biens.countByStatut(StatutBien.DISPONIBLE),
            biens.countByStatut(StatutBien.RESERVE),
            biens.countByStatut(StatutBien.VENDU),
            biens.countByStatut(StatutBien.LOUE),
            biens.countByVisible(false),
            biens.count(),
            demandes.countByStatut(StatutDemande.NOUVELLE),
            demandes.count(),
            top, dernieres);
    }

    // ---------- Demandes clients ----------
    @GetMapping("/demandes")
    List<DemandeDto> demandes(@RequestParam(required = false) StatutDemande statut) {
        var list = statut == null ? demandes.findAllByOrderByCreatedAtDesc()
            : demandes.findByStatutOrderByCreatedAtDesc(statut);
        return list.stream().map(DemandeDto::of).toList();
    }

    @PatchMapping("/demandes/{id}")
    DemandeDto updateDemande(@PathVariable Long id, @Valid @RequestBody StatutDemandeRequest req) {
        Demande d = demandes.findById(id).orElseThrow(() -> new ApiException.NotFound("Demande introuvable"));
        d.setStatut(req.statut());
        if (req.noteInterne() != null) d.setNoteInterne(req.noteInterne());
        return DemandeDto.of(demandes.save(d));
    }

    @DeleteMapping("/demandes/{id}")
    void deleteDemande(@PathVariable Long id) { demandes.deleteById(id); }

    // ---------- Informations de l'agence (gerant uniquement, voir SecurityConfig) ----------
    @GetMapping("/agence")
    AgenceDto agence() {
        return settings.findAll().stream().findFirst().map(AgenceDto::of)
            .orElseThrow(() -> new ApiException.NotFound("Parametres introuvables"));
    }

    @PutMapping("/agence")
    @Transactional
    AgenceDto updateAgence(@RequestBody AgenceRequest r) {
        AgencySettings s = settings.findAll().stream().findFirst().orElseGet(AgencySettings::new);
        s.setNomAgence(r.nomAgence()); s.setVille(r.ville()); s.setSlogan(r.slogan());
        s.setTelephone(r.telephone()); s.setWhatsapp(r.whatsapp()); s.setEmail(r.email());
        s.setAdresse(r.adresse()); s.setHoraires(r.horaires()); s.setAPropos(r.aPropos());
        s.setMapsQuery(r.mapsQuery()); s.setLogoUrl(r.logoUrl());
        s.setFacebookUrl(r.facebookUrl()); s.setInstagramUrl(r.instagramUrl());
        return AgenceDto.of(settings.save(s));
    }

    // ---------- Comptes : 2 maximum (gerant + employe) ----------
    @GetMapping("/comptes")
    List<UserDto> comptes() { return users.findAll().stream().map(UserDto::of).toList(); }

    @PostMapping("/comptes")
    UserDto createCompte(@Valid @RequestBody UserRequest r) {
        if (users.count() >= 2) throw new ApiException.BadRequest("Maximum 2 comptes autorises (gerant + employe)");
        if (users.findByEmail(r.email().toLowerCase()).isPresent())
            throw new ApiException.BadRequest("Cet email est deja utilise");
        AppUser u = new AppUser();
        u.setNom(r.nom()); u.setEmail(r.email().toLowerCase());
        u.setPasswordHash(encoder.encode(r.password())); u.setRole(r.role()); u.setActif(true);
        return UserDto.of(users.save(u));
    }

    @PutMapping("/comptes/{id}")
    UserDto updateCompte(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest r) {
        AppUser u = users.findById(id).orElseThrow(() -> new ApiException.NotFound("Compte introuvable"));
        if (r.nom() != null) u.setNom(r.nom());
        if (r.email() != null) u.setEmail(r.email().toLowerCase());
        if (r.role() != null) u.setRole(r.role());
        if (r.actif() != null) u.setActif(r.actif());
        if (r.password() != null && !r.password().isBlank()) u.setPasswordHash(encoder.encode(r.password()));
        return UserDto.of(users.save(u));
    }

    @DeleteMapping("/comptes/{id}")
    void deleteCompte(@PathVariable Long id) {
        if (users.count() <= 1) throw new ApiException.BadRequest("Impossible de supprimer le dernier compte");
        users.deleteById(id);
    }
}
