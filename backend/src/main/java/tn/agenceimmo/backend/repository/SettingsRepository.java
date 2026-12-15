package tn.agenceimmo.backend.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.agenceimmo.backend.model.AgencySettings;
public interface SettingsRepository extends JpaRepository<AgencySettings, Long> {}
