package tn.agenceimmo.backend.web;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.agenceimmo.backend.dto.request.ClientRequestCreate;
import tn.agenceimmo.backend.dto.request.ClientRequestDto;
import tn.agenceimmo.backend.service.ClientRequestService;

@RestController
@RequestMapping("/api/public/requests")
@RequiredArgsConstructor
public class PublicRequestController {

    private final ClientRequestService requestService;

    @PostMapping
    public ResponseEntity<ClientRequestDto> create(@Valid @RequestBody ClientRequestCreate request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requestService.create(request));
    }
}
