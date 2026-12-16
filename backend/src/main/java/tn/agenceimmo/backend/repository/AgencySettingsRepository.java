package tn.agenceimmo.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.agenceimmo.backend.domain.AgencySettings;

public interface AgencySettingsRepository extends JpaRepository<AgencySettings, Long> {
}
