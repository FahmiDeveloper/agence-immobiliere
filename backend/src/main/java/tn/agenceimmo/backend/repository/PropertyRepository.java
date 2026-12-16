package tn.agenceimmo.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import tn.agenceimmo.backend.domain.Property;
import tn.agenceimmo.backend.domain.PropertyStatus;

import java.util.List;
import java.util.Optional;

public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {

    Optional<Property> findByReferenceIgnoreCase(String reference);

    long countByStatus(PropertyStatus status);

    long countByPublishedTrue();

    long countByPublishedFalse();

    long countByHiddenTrue();

    long countByPublishedTrueAndHiddenFalse();

    @Query("select coalesce(sum(p.viewCount), 0) from Property p")
    long sumViewCount();

    List<Property> findTop5ByPublishedTrueAndHiddenFalseOrderByViewCountDesc();

    @Query("""
            select distinct p.city
            from Property p
            where p.published = true and p.hidden = false
            order by p.city
            """)
    List<String> findPublicCities();
}
