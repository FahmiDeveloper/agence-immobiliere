package tn.agenceimmo.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.agenceimmo.backend.domain.AppUser;

import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    Optional<AppUser> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByActiveTrue();
}
