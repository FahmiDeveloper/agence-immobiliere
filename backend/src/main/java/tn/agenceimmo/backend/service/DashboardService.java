package tn.agenceimmo.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.agenceimmo.backend.domain.PropertyStatus;
import tn.agenceimmo.backend.domain.RequestStatus;
import tn.agenceimmo.backend.dto.dashboard.DashboardDto;
import tn.agenceimmo.backend.mapper.DtoMapper;
import tn.agenceimmo.backend.repository.ClientRequestRepository;
import tn.agenceimmo.backend.repository.PropertyRepository;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final PropertyRepository propertyRepository;
    private final ClientRequestRepository requestRepository;
    private final DtoMapper mapper;

    @Transactional(readOnly = true)
    public DashboardDto dashboard() {
        return new DashboardDto(
                propertyRepository.count(),
                propertyRepository.countByPublishedTrue(),
                propertyRepository.countByPublishedFalse(),
                propertyRepository.countByHiddenTrue(),
                propertyRepository.countByStatus(PropertyStatus.DISPONIBLE),
                propertyRepository.countByStatus(PropertyStatus.RESERVE),
                propertyRepository.countByStatus(PropertyStatus.VENDU),
                propertyRepository.countByStatus(PropertyStatus.LOUE),
                requestRepository.countByStatus(RequestStatus.NOUVELLE),
                requestRepository.countByStatus(RequestStatus.EN_COURS),
                requestRepository.countByStatus(RequestStatus.TRAITEE),
                requestRepository.count(),
                propertyRepository.sumViewCount(),
                propertyRepository.findTop5ByPublishedTrueAndHiddenFalseOrderByViewCountDesc().stream()
                        .map(mapper::toSummary)
                        .toList(),
                requestRepository.findTop5ByOrderByCreatedAtDesc().stream()
                        .map(mapper::toRequest)
                        .toList()
        );
    }
}
