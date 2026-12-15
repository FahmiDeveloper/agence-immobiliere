package tn.agenceimmo.backend.repository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.agenceimmo.backend.model.Bien;
import tn.agenceimmo.backend.model.Enums.StatutBien;
import tn.agenceimmo.backend.model.Enums.TypeBien;
import tn.agenceimmo.backend.model.Enums.TypeOffre;

public interface BienRepository extends JpaRepository<Bien, Long> {
    Optional<Bien> findByReference(String reference);
    List<Bien> findAllByOrderByCreatedAtDesc();
    List<Bien> findTop5ByOrderByVuesDesc();
    long countByStatut(StatutBien statut);
    long countByVisible(boolean visible);

    /** Liste publique : biens visibles et non vendus/loues, filtres optionnels (null = ignore). */
    @Query("""
        SELECT b FROM Bien b WHERE b.visible = true
          AND b.statut NOT IN (tn.agenceimmo.backend.model.Enums$StatutBien.VENDU,
                               tn.agenceimmo.backend.model.Enums$StatutBien.LOUE)
          AND (:offre IS NULL OR b.typeOffre = :offre)
          AND (:type IS NULL OR b.typeBien = :type)
          AND (:ville IS NULL OR lower(b.ville) = lower(cast(:ville as string)))
          AND (:prixMin IS NULL OR b.prix >= :prixMin)
          AND (:prixMax IS NULL OR b.prix <= :prixMax)
          AND (:piecesMin IS NULL OR b.nbPieces >= :piecesMin)
          AND (:q IS NULL OR lower(b.titre) LIKE lower(concat('%', cast(:q as string), '%'))
               OR lower(b.quartier) LIKE lower(concat('%', cast(:q as string), '%'))
               OR lower(b.ville) LIKE lower(concat('%', cast(:q as string), '%')))
        """)
    List<Bien> findPublic(@Param("offre") TypeOffre offre, @Param("type") TypeBien type,
                          @Param("ville") String ville, @Param("prixMin") BigDecimal prixMin,
                          @Param("prixMax") BigDecimal prixMax, @Param("piecesMin") Integer piecesMin,
                          @Param("q") String q, Pageable pageable);

    @Query("SELECT DISTINCT b.ville FROM Bien b WHERE b.visible = true AND b.ville IS NOT NULL ORDER BY b.ville")
    List<String> findDistinctVilles();

    @Query("""
        SELECT b FROM Bien b WHERE b.visible = true AND b.id <> :id
          AND b.statut NOT IN (tn.agenceimmo.backend.model.Enums$StatutBien.VENDU,
                               tn.agenceimmo.backend.model.Enums$StatutBien.LOUE)
          AND (b.typeBien = :type OR lower(b.ville) = lower(cast(:ville as string)))
        """)
    List<Bien> findSimilaires(@Param("id") Long id, @Param("type") TypeBien type,
                              @Param("ville") String ville, Pageable pageable);
}
