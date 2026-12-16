package tn.agenceimmo.backend.service;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.agenceimmo.backend.domain.ClientRequest;
import tn.agenceimmo.backend.domain.Property;
import tn.agenceimmo.backend.domain.RequestStatus;
import tn.agenceimmo.backend.dto.PageResponse;
import tn.agenceimmo.backend.dto.request.ClientRequestCreate;
import tn.agenceimmo.backend.dto.request.ClientRequestDto;
import tn.agenceimmo.backend.dto.request.ClientRequestUpdate;
import tn.agenceimmo.backend.exception.BadRequestException;
import tn.agenceimmo.backend.exception.NotFoundException;
import tn.agenceimmo.backend.mapper.DtoMapper;
import tn.agenceimmo.backend.repository.ClientRequestRepository;
import tn.agenceimmo.backend.repository.PropertyRepository;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ClientRequestService {

    private final ClientRequestRepository requestRepository;
    private final PropertyRepository propertyRepository;
    private final DtoMapper mapper;

    @Transactional
    public ClientRequestDto create(ClientRequestCreate request) {
        ClientRequest entity = new ClientRequest();
        if (request.propertyId() != null) {
            Property property = propertyRepository.findById(request.propertyId())
                    .orElseThrow(() -> new NotFoundException("Le bien concerne est introuvable."));
            entity.setProperty(property);
        }
        entity.setFullName(request.fullName().trim());
        entity.setPhone(request.phone().trim());
        entity.setMessage(request.message().trim());
        entity.setStatus(RequestStatus.NOUVELLE);
        return mapper.toRequest(requestRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public PageResponse<ClientRequestDto> search(RequestStatus status, String q, int page, int size) {
        Specification<ClientRequest> spec = (root, query, cb) -> cb.conjunction();
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> {
                Join<ClientRequest, Property> property = root.join("property", JoinType.LEFT);
                return cb.or(
                        cb.like(cb.lower(root.get("fullName")), like),
                        cb.like(cb.lower(root.get("phone")), like),
                        cb.like(cb.lower(root.get("message")), like),
                        cb.like(cb.lower(property.get("title")), like),
                        cb.like(cb.lower(property.get("reference")), like)
                );
            });
        }
        PageRequest pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Order.desc("createdAt"))
        );
        Page<ClientRequest> result = requestRepository.findAll(spec, pageable);
        return PageResponse.from(result.map(mapper::toRequest));
    }

    @Transactional
    public ClientRequestDto update(Long id, ClientRequestUpdate request) {
        if (request.status() == null && request.privateNote() == null) {
            throw new BadRequestException("Aucun changement demande.");
        }
        ClientRequest entity = requestRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Demande introuvable."));
        if (request.status() != null) {
            entity.setStatus(request.status());
        }
        if (request.privateNote() != null) {
            String note = request.privateNote().trim();
            entity.setPrivateNote(note.isEmpty() ? null : note);
        }
        return mapper.toRequest(entity);
    }

    @Transactional(readOnly = true)
    public ClientRequestDto get(Long id) {
        return requestRepository.findById(id)
                .map(mapper::toRequest)
                .orElseThrow(() -> new NotFoundException("Demande introuvable."));
    }
}
