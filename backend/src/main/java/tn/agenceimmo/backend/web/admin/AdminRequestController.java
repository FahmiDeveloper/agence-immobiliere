package tn.agenceimmo.backend.web.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tn.agenceimmo.backend.domain.RequestStatus;
import tn.agenceimmo.backend.dto.PageResponse;
import tn.agenceimmo.backend.dto.request.ClientRequestDto;
import tn.agenceimmo.backend.dto.request.ClientRequestUpdate;
import tn.agenceimmo.backend.service.ClientRequestService;

@RestController
@RequestMapping("/api/admin/requests")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('MANAGER','EMPLOYEE')")
public class AdminRequestController {

    private final ClientRequestService requestService;

    @GetMapping
    public PageResponse<ClientRequestDto> search(
            @RequestParam(required = false) RequestStatus status,
            @RequestParam(required = false) String q,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "20") int size
    ) {
        return requestService.search(status, q, page, size);
    }

    @GetMapping("/{id}")
    public ClientRequestDto get(@PathVariable Long id) {
        return requestService.get(id);
    }

    @PatchMapping("/{id}")
    public ClientRequestDto update(
            @PathVariable Long id,
            @Valid @RequestBody ClientRequestUpdate request
    ) {
        return requestService.update(id, request);
    }
}
