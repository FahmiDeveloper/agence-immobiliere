package tn.agenceimmo.backend.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "agency_settings")
@Getter
@Setter
@NoArgsConstructor
public class AgencySettings {

    @Id
    private Long id = 1L;

    @Column(name = "agency_name", nullable = false, length = 160)
    private String agencyName;

    @Column(length = 200)
    private String slogan;

    @Column(length = 40)
    private String phone;

    @Column(length = 40)
    private String whatsapp;

    @Column(length = 160)
    private String email;

    @Column(length = 255)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(length = 200)
    private String hours;

    @Column(name = "about_text", columnDefinition = "text")
    private String aboutText;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "facebook_url", length = 500)
    private String facebookUrl;

    @Column(name = "instagram_url", length = 500)
    private String instagramUrl;

    private Double latitude;

    private Double longitude;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }
}
