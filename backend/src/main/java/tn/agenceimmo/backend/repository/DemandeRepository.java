package tn.agenceimmo.backend.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.agenceimmo.backend.model.Demande;
import tn.agenceimmo.backend.model.Enums.StatutDemande;
public interface DemandeRepository extends JpaRepository<Demande, Long> {
    List<Demande> findAllByOrderByCreatedAtDesc();
    List<Demande> findByStatutOrderByCreatedAtDesc(StatutDemande statut);
    long countByStatut(StatutDemande statut);
}
