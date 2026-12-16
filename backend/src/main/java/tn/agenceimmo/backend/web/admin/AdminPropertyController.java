package tn.agenceimmo.backend.web.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import tn.agenceimmo.backend.domain.OfferType;
import tn.agenceimmo.backend.domain.PropertyStatus;
import tn.agenceimmo.backend.dto.PageResponse;
import tn.agenceimmo.backend.dto.property.ImageOrderRequest;
import tn.agenceimmo.backend.dto.property.PropertyAdminDto;
import tn.agenceimmo.backend.dto.property.PropertyFlagsRequest;
import tn.agenceimmo.backend.dto.property.PropertyImageDto;
import tn.agenceimmo.backend.dto.property.PropertyRequest;
import tn.agenceimmo.backend.dto.property.PropertyStatusRequest;
import tn.agenceimmo.backend.service.PropertyService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/properties")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('MANAGER','EMPLOYEE')")
public class AdminPropertyController {

    private final PropertyService propertyService;

    @GetMapping
    public PageResponse<PropertyAdminDto> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) PropertyStatus status,
            @RequestParam(required = false) OfferType offerType,
            @RequestParam(required = false) Boolean published,
            @RequestParam(required = false) Boolean hidden,
            @RequestParam(required = false, defaultValue = "recent") String sort,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "20") int size
    ) {
        return propertyService.adminSearch(q, status, offerType, published, hidden, sort, page, size);
    }

    @GetMapping("/{id}")
    public PropertyAdminDto get(@PathVariable Long id) {
        return propertyService.adminGet(id);
    }

    @PostMapping
    public ResponseEntity<PropertyAdminDto> create(@Valid @RequestBody PropertyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(propertyService.create(request));
    }

    @PutMapping("/{id}")
    public PropertyAdminDto update(@PathVariable Long id, @Valid @RequestBody PropertyRequest request) {
        return propertyService.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public PropertyAdminDto updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody PropertyStatusRequest request
    ) {
        return propertyService.updateStatus(id, request.status());
    }

    @PatchMapping("/{id}/flags")
    public PropertyAdminDto updateFlags(
            @PathVariable Long id,
            @RequestBody PropertyFlagsRequest request
    ) {
        return propertyService.updateFlags(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        propertyService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PropertyImageDto> addImage(
            @PathVariable Long id,
            @RequestPart("file") MultipartFile file
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(propertyService.addImage(id, file));
    }

    @DeleteMapping("/{id}/images/{imageId}")
    public ResponseEntity<Void> deleteImage(@PathVariable Long id, @PathVariable Long imageId) {
        propertyService.deleteImage(id, imageId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/images/order")
    public List<PropertyImageDto> reorderImages(
            @PathVariable Long id,
            @Valid @RequestBody ImageOrderRequest request
    ) {
        return propertyService.reorderImages(id, request);
    }
}
