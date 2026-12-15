package tn.agenceimmo.backend.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import tn.agenceimmo.backend.model.Enums.StatutDemande;

@Entity
@Table(name = "demande")
public class Demande {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nom;
    @Column(nullable = false)
    private String telephone;
    @Column(columnDefinition = "TEXT")
    private String message;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bien_id")
    private Bien bien;
    private String bienTitre;
    private String bienReference;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private StatutDemande statut = StatutDemande.NOUVELLE;
    @Column(columnDefinition = "TEXT")
    private String noteInterne;
    @Column(name = "created_at", insertable = false, updatable = false)
    private OffsetDateTime createdAt;
    @Column(name = "updated_at", insertable = false, updatable = false)
    private OffsetDateTime updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String v) { this.nom = v; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String v) { this.telephone = v; }
    public String getMessage() { return message; }
    public void setMessage(String v) { this.message = v; }
    public Bien getBien() { return bien; }
    public void setBien(Bien v) { this.bien = v; }
    public String getBienTitre() { return bienTitre; }
    public void setBienTitre(String v) { this.bienTitre = v; }
    public String getBienReference() { return bienReference; }
    public void setBienReference(String v) { this.bienReference = v; }
    public StatutDemande getStatut() { return statut; }
    public void setStatut(StatutDemande v) { this.statut = v; }
    public String getNoteInterne() { return noteInterne; }
    public void setNoteInterne(String v) { this.noteInterne = v; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
