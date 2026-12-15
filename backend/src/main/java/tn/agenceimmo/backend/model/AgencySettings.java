package tn.agenceimmo.backend.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "agence_settings")
public class AgencySettings {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nomAgence;
    private String ville;
    private String slogan;
    private String telephone;
    private String whatsapp;
    private String email;
    private String adresse;
    @Column(columnDefinition = "TEXT")
    private String horaires;
    @Column(columnDefinition = "TEXT")
    private String aPropos;
    private String mapsQuery;
    private String logoUrl;
    private String facebookUrl;
    private String instagramUrl;
    @Column(name = "updated_at", insertable = false, updatable = false)
    private OffsetDateTime updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNomAgence() { return nomAgence; }
    public void setNomAgence(String v) { this.nomAgence = v; }
    public String getVille() { return ville; }
    public void setVille(String v) { this.ville = v; }
    public String getSlogan() { return slogan; }
    public void setSlogan(String v) { this.slogan = v; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String v) { this.telephone = v; }
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String v) { this.whatsapp = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getAdresse() { return adresse; }
    public void setAdresse(String v) { this.adresse = v; }
    public String getHoraires() { return horaires; }
    public void setHoraires(String v) { this.horaires = v; }
    public String getAPropos() { return aPropos; }
    public void setAPropos(String v) { this.aPropos = v; }
    public String getMapsQuery() { return mapsQuery; }
    public void setMapsQuery(String v) { this.mapsQuery = v; }
    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String v) { this.logoUrl = v; }
    public String getFacebookUrl() { return facebookUrl; }
    public void setFacebookUrl(String v) { this.facebookUrl = v; }
    public String getInstagramUrl() { return instagramUrl; }
    public void setInstagramUrl(String v) { this.instagramUrl = v; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
