package tn.agenceimmo.backend.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import tn.agenceimmo.backend.model.Enums.StatutBien;
import tn.agenceimmo.backend.model.Enums.TypeBien;
import tn.agenceimmo.backend.model.Enums.TypeOffre;

@Entity
@Table(name = "bien")
public class Bien {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String reference;
    @Column(nullable = false)
    private String titre;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private TypeOffre typeOffre;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private TypeBien typeBien;
    @Column(nullable = false)
    private BigDecimal prix;
    private String ville;
    private String quartier;
    private Integer surface;
    private Integer nbPieces;
    private Integer chambres;
    private Integer sallesDeBain;
    private String etage;
    @Column(columnDefinition = "TEXT")
    private String equipements;
    @Column(columnDefinition = "TEXT")
    private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private StatutBien statut = StatutBien.DISPONIBLE;
    @Column(nullable = false)
    private boolean visible = true;
    private boolean aLaUne;
    @Column(nullable = false)
    private long vues;
    @Column(name = "created_at", insertable = false, updatable = false)
    private OffsetDateTime createdAt;
    @Column(name = "updated_at", insertable = false, updatable = false)
    private OffsetDateTime updatedAt;

    @OneToMany(mappedBy = "bien", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("ordre ASC, id ASC")
    private List<PhotoBien> photos = new ArrayList<>();

    public String photoPrincipaleUrl() {
        return photos.stream().filter(PhotoBien::isPrincipale).findFirst()
            .or(() -> photos.stream().findFirst())
            .map(PhotoBien::getImageUrl).orElse(null);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getReference() { return reference; }
    public void setReference(String v) { this.reference = v; }
    public String getTitre() { return titre; }
    public void setTitre(String v) { this.titre = v; }
    public TypeOffre getTypeOffre() { return typeOffre; }
    public void setTypeOffre(TypeOffre v) { this.typeOffre = v; }
    public TypeBien getTypeBien() { return typeBien; }
    public void setTypeBien(TypeBien v) { this.typeBien = v; }
    public BigDecimal getPrix() { return prix; }
    public void setPrix(BigDecimal v) { this.prix = v; }
    public String getVille() { return ville; }
    public void setVille(String v) { this.ville = v; }
    public String getQuartier() { return quartier; }
    public void setQuartier(String v) { this.quartier = v; }
    public Integer getSurface() { return surface; }
    public void setSurface(Integer v) { this.surface = v; }
    public Integer getNbPieces() { return nbPieces; }
    public void setNbPieces(Integer v) { this.nbPieces = v; }
    public Integer getChambres() { return chambres; }
    public void setChambres(Integer v) { this.chambres = v; }
    public Integer getSallesDeBain() { return sallesDeBain; }
    public void setSallesDeBain(Integer v) { this.sallesDeBain = v; }
    public String getEtage() { return etage; }
    public void setEtage(String v) { this.etage = v; }
    public String getEquipements() { return equipements; }
    public void setEquipements(String v) { this.equipements = v; }
    public String getDescription() { return description; }
    public void setDescription(String v) { this.description = v; }
    public StatutBien getStatut() { return statut; }
    public void setStatut(StatutBien v) { this.statut = v; }
    public boolean isVisible() { return visible; }
    public void setVisible(boolean v) { this.visible = v; }
    public boolean isALaUne() { return aLaUne; }
    public void setALaUne(boolean v) { this.aLaUne = v; }
    public long getVues() { return vues; }
    public void setVues(long v) { this.vues = v; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public List<PhotoBien> getPhotos() { return photos; }
    public void setPhotos(List<PhotoBien> v) { this.photos = v; }
}
