package tn.agenceimmo.backend.repository;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.agenceimmo.backend.model.AppUser;
public interface UserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByEmail(String email);
}
