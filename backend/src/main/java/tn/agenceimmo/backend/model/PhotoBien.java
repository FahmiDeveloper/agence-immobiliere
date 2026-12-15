package tn.agenceimmo.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "photo_bien")
public class PhotoBien {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bien_id", nullable = false)
    @JsonIgnore
    private Bien bien;
    @Column(nullable = false)
    private String imageUrl;
    @Column(nullable = false)
    private int ordre;
    @Column(nullable = false)
    private boolean principale;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Bien getBien() { return bien; }
    public void setBien(Bien v) { this.bien = v; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String v) { this.imageUrl = v; }
    public int getOrdre() { return ordre; }
    public void setOrdre(int v) { this.ordre = v; }
    public boolean isPrincipale() { return principale; }
    public void setPrincipale(boolean v) { this.principale = v; }
}
