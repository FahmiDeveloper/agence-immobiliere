package tn.agenceimmo.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import tn.agenceimmo.backend.domain.ClientRequest;
import tn.agenceimmo.backend.domain.RequestStatus;

import java.util.List;

public interface ClientRequestRepository extends JpaRepository<ClientRequest, Long>, JpaSpecificationExecutor<ClientRequest> {

    long countByStatus(RequestStatus status);

    long countByStatusIn(List<RequestStatus> statuses);

    List<ClientRequest> findTop5ByOrderByCreatedAtDesc();
}
