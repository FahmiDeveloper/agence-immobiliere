package tn.agenceimmo.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import tn.agenceimmo.backend.domain.OfferType;
import tn.agenceimmo.backend.domain.Property;
import tn.agenceimmo.backend.domain.PropertyImage;
import tn.agenceimmo.backend.domain.PropertyStatus;
import tn.agenceimmo.backend.domain.PropertyType;
import tn.agenceimmo.backend.dto.PageResponse;
import tn.agenceimmo.backend.dto.property.FiltersMetaDto;
import tn.agenceimmo.backend.dto.property.ImageOrderRequest;
import tn.agenceimmo.backend.dto.property.PropertyAdminDto;
import tn.agenceimmo.backend.dto.property.PropertyDetailDto;
import tn.agenceimmo.backend.dto.property.PropertyFlagsRequest;
import tn.agenceimmo.backend.dto.property.PropertyImageDto;
import tn.agenceimmo.backend.dto.property.PropertyRequest;
import tn.agenceimmo.backend.dto.property.PropertySummaryDto;
import tn.agenceimmo.backend.exception.BadRequestException;
import tn.agenceimmo.backend.exception.NotFoundException;
import tn.agenceimmo.backend.mapper.DtoMapper;
import tn.agenceimmo.backend.repository.PropertyRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private static final int MAX_IMAGES = 15;

    private final PropertyRepository propertyRepository;
    private final DtoMapper mapper;
    private final ImageStorageService imageStorageService;

    // ------------------------------------------------------------------ PUBLIC

    @Transactional(readOnly = true)
    public PageResponse<PropertySummaryDto> publicSearch(
            String q,
            OfferType offerType,
            PropertyType propertyType,
            String city,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minRooms,
            String sort,
            int page,
            int size
    ) {
        Specification<Property> spec = visibleSpec();
        if (hasText(q)) {
            spec = spec.and(keywordSpec(q));
        }
        if (offerType != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("offerType"), offerType));
        }
        if (propertyType != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("propertyType"), propertyType));
        }
        if (hasText(city)) {
            String normalizedCity = city.trim().toLowerCase(Locale.ROOT);
            spec = spec.and((root, query, cb) ->
                    cb.equal(cb.lower(root.get("city")), normalizedCity));
        }
        if (minPrice != null) {
            spec = spec.and((root, query, cb) ->
                    cb.greaterThanOrEqualTo(root.get("price"), minPrice));
        }
        if (maxPrice != null) {
            spec = spec.and((root, query, cb) ->
                    cb.lessThanOrEqualTo(root.get("price"), maxPrice));
        }
        if (minRooms != null && minRooms > 0) {
            spec = spec.and((root, query, cb) ->
                    cb.greaterThanOrEqualTo(root.get("rooms"), minRooms));
        }

        Page<Property> result = propertyRepository.findAll(spec, pageRequest(page, size, publicSort(sort)));
        return PageResponse.from(result.map(mapper::toSummary));
    }

    @Transactional(readOnly = true)
    public List<PropertySummaryDto> featured(int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), 12);
        Specification<Property> spec = visibleSpec()
                .and((root, query, cb) -> cb.isTrue(root.get("featured")));
        List<Property> featured = propertyRepository
                .findAll(spec, PageRequest.of(0, safeLimit, Sort.by(Sort.Direction.DESC, "createdAt")))
                .getContent();

        List<PropertySummaryDto> result = new ArrayList<>(featured.stream().map(mapper::toSummary).toList());
        if (result.size() < safeLimit) {
            Set<Long> excluded = new HashSet<>();
            featured.forEach(property -> excluded.add(property.getId()));
            Specification<Property> fallback = visibleSpec()
                    .and((root, query, cb) -> excluded.isEmpty()
                            ? cb.conjunction()
                            : cb.not(root.get("id").in(excluded)));
            List<Property> latest = propertyRepository.findAll(
                    fallback,
                    PageRequest.of(0, safeLimit - result.size(), Sort.by(Sort.Direction.DESC, "createdAt"))
            ).getContent();
            result.addAll(latest.stream().map(mapper::toSummary).toList());
        }
        return result;
    }

    @Transactional
    public PropertyDetailDto publicDetail(String idOrReference) {
        Property property = resolve(idOrReference);
        if (!property.isPublished() || property.isHidden()) {
            throw new NotFoundException("Ce bien n'est pas disponible.");
        }
        property.setViewCount(property.getViewCount() + 1);
        return mapper.toDetail(property);
    }

    @Transactional(readOnly = true)
    public List<PropertySummaryDto> similar(Long id, int limit) {
        Property property = requireProperty(id);
        if (!property.isPublished() || property.isHidden()) {
            return List.of();
        }
        String city = property.getCity() == null ? "" : property.getCity().toLowerCase(Locale.ROOT);
        Specification<Property> spec = visibleSpec().and((root, query, cb) -> cb.and(
                cb.notEqual(root.get("id"), id),
                cb.or(
                        cb.equal(root.get("propertyType"), property.getPropertyType()),
                        cb.equal(cb.lower(root.get("city")), city)
                )
        ));
        return propertyRepository.findAll(
                        spec,
                        PageRequest.of(0, Math.min(Math.max(limit, 1), 6), Sort.by(Sort.Direction.DESC, "createdAt"))
                ).map(mapper::toSummary)
                .getContent();
    }

    @Transactional(readOnly = true)
    public FiltersMetaDto filtersMeta() {
        return new FiltersMetaDto(propertyRepository.findPublicCities());
    }

    // ------------------------------------------------------------------- ADMIN

    @Transactional(readOnly = true)
    public PageResponse<PropertyAdminDto> adminSearch(
            String q,
            PropertyStatus status,
            OfferType offerType,
            Boolean published,
            Boolean hidden,
            String sort,
            int page,
            int size
    ) {
        Specification<Property> spec = (root, query, cb) -> cb.conjunction();
        if (hasText(q)) {
            spec = spec.and(keywordSpec(q));
        }
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (offerType != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("offerType"), offerType));
        }
        if (published != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("published"), published));
        }
        if (hidden != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("hidden"), hidden));
        }
        Page<Property> result = propertyRepository.findAll(spec, pageRequest(page, size, adminSort(sort)));
        return PageResponse.from(result.map(mapper::toAdmin));
    }

    @Transactional(readOnly = true)
    public PropertyAdminDto adminGet(Long id) {
        return mapper.toAdmin(requireProperty(id));
    }

    @Transactional
    public PropertyAdminDto create(PropertyRequest request) {
        Property property = new Property();
        apply(property, request);
        property.setViewCount(0);
        propertyRepository.save(property);
        property.setReference(referenceFor(property.getId()));
        return mapper.toAdmin(property);
    }

    @Transactional
    public PropertyAdminDto update(Long id, PropertyRequest request) {
        Property property = requireProperty(id);
        apply(property, request);
        if (property.getReference() == null) {
            property.setReference(referenceFor(property.getId()));
        }
        if (property.getStatus() == PropertyStatus.VENDU || property.getStatus() == PropertyStatus.LOUE) {
            property.setFeatured(false);
        }
        return mapper.toAdmin(property);
    }

    @Transactional
    public PropertyAdminDto updateStatus(Long id, PropertyStatus status) {
        Property property = requireProperty(id);
        property.setStatus(status);
        if (status == PropertyStatus.VENDU || status == PropertyStatus.LOUE) {
            property.setFeatured(false);
        }
        return mapper.toAdmin(property);
    }

    @Transactional
    public PropertyAdminDto updateFlags(Long id, PropertyFlagsRequest request) {
        if (request.published() == null && request.hidden() == null && request.featured() == null) {
            throw new BadRequestException("Aucun changement demande.");
        }
        Property property = requireProperty(id);
        if (request.published() != null) {
            property.setPublished(request.published());
        }
        if (request.hidden() != null) {
            property.setHidden(request.hidden());
        }
        if (request.featured() != null) {
            boolean sold = property.getStatus() == PropertyStatus.VENDU || property.getStatus() == PropertyStatus.LOUE;
            property.setFeatured(!sold && request.featured());
        }
        return mapper.toAdmin(property);
    }

    @Transactional
    public void delete(Long id) {
        Property property = requireProperty(id);
        List<String> urls = property.getImages().stream()
                .map(PropertyImage::getUrl)
                .toList();
        propertyRepository.delete(property);
        propertyRepository.flush();
        urls.forEach(imageStorageService::deleteQuietly);
    }

    // ------------------------------------------------------------------ IMAGES

    @Transactional
    public PropertyImageDto addImage(Long propertyId, MultipartFile file) {
        Property property = requireProperty(propertyId);
        if (property.getImages().size() >= MAX_IMAGES) {
            throw new BadRequestException("Un bien ne peut pas contenir plus de 15 photos.");
        }
        String url = imageStorageService.store(file, "properties/" + propertyId);
        PropertyImage image = new PropertyImage();
        image.setUrl(url);
        image.setPosition(property.getImages().size());
        property.addImage(image);
        // La propriete est deja geree par la transaction : flush suffit.
        // saveAndFlush(property) declencherait un merge et l'image retournee
        // n'aurait pas encore son identifiant genere.
        propertyRepository.flush();
        return mapper.toImage(image);
    }

    @Transactional
    public void deleteImage(Long propertyId, Long imageId) {
        Property property = requireProperty(propertyId);
        PropertyImage image = property.getImages().stream()
                .filter(item -> item.getId().equals(imageId))
                .findFirst()
                .orElseThrow(() -> new NotFoundException("Photo introuvable."));
        property.getImages().remove(image);
        reindex(property);
        propertyRepository.saveAndFlush(property);
        imageStorageService.deleteQuietly(image.getUrl());
    }

    @Transactional
    public List<PropertyImageDto> reorderImages(Long propertyId, ImageOrderRequest request) {
        Property property = requireProperty(propertyId);
        if (request.imageIds().size() != property.getImages().size()) {
            throw new BadRequestException("La liste des photos est incomplete.");
        }
        Set<Long> existingIds = new HashSet<>();
        property.getImages().forEach(image -> existingIds.add(image.getId()));
        if (!existingIds.equals(new HashSet<>(request.imageIds()))) {
            throw new BadRequestException("Les photos envoyees ne correspondent pas a ce bien.");
        }
        for (int index = 0; index < request.imageIds().size(); index++) {
            Long imageId = request.imageIds().get(index);
            int position = index;
            property.getImages().stream()
                    .filter(image -> image.getId().equals(imageId))
                    .findFirst()
                    .ifPresent(image -> image.setPosition(position));
        }
        propertyRepository.saveAndFlush(property);
        return property.getImages().stream()
                .sorted(Comparator.comparingInt(PropertyImage::getPosition))
                .map(mapper::toImage)
                .toList();
    }

    // ----------------------------------------------------------------- HELPERS

    private void apply(Property property, PropertyRequest request) {
        property.setTitle(request.title().trim());
        property.setDescription(request.description().trim());
        property.setOfferType(request.offerType());
        property.setPropertyType(request.propertyType());
        property.setStatus(request.status() == null ? PropertyStatus.DISPONIBLE : request.status());
        property.setPrice(request.price());
        property.setArea(request.area());
        property.setRooms(request.rooms());
        property.setBedrooms(request.bedrooms());
        property.setBathrooms(request.bathrooms());
        property.setCity(request.city().trim());
        property.setNeighborhood(trimToNull(request.neighborhood()));
        property.setAddress(trimToNull(request.address()));
        property.setLatitude(request.latitude());
        property.setLongitude(request.longitude());
        property.setFeatures(mapper.joinFeatures(request.features()));
        property.setPublished(request.published());
        property.setHidden(request.hidden());
        property.setFeatured(request.featured());
    }

    private void reindex(Property property) {
        for (int index = 0; index < property.getImages().size(); index++) {
            property.getImages().get(index).setPosition(index);
        }
    }

    private Property resolve(String idOrReference) {
        if (idOrReference == null || idOrReference.isBlank()) {
            throw new NotFoundException("Bien introuvable.");
        }
        if (idOrReference.matches("\\d+")) {
            return requireProperty(Long.parseLong(idOrReference));
        }
        return propertyRepository.findByReferenceIgnoreCase(idOrReference.trim())
                .orElseThrow(() -> new NotFoundException("Bien introuvable."));
    }

    private Property requireProperty(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Bien introuvable."));
    }

    private Specification<Property> visibleSpec() {
        return (root, query, cb) -> cb.and(
                cb.isTrue(root.get("published")),
                cb.isFalse(root.get("hidden")),
                root.get("status").in(PropertyStatus.DISPONIBLE, PropertyStatus.RESERVE)
        );
    }

    private Specification<Property> keywordSpec(String q) {
        String like = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
        return (root, query, cb) -> cb.or(
                cb.like(cb.lower(root.get("title")), like),
                cb.like(cb.lower(root.get("description")), like),
                cb.like(cb.lower(root.get("city")), like),
                cb.like(cb.lower(root.get("neighborhood")), like),
                cb.like(cb.lower(root.get("reference")), like)
        );
    }

    private PageRequest pageRequest(int page, int size, Sort sort) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 60);
        return PageRequest.of(safePage, safeSize, sort);
    }

    private Sort publicSort(String sort) {
        if ("price_asc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.asc("price"), Sort.Order.desc("createdAt"));
        }
        if ("price_desc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.desc("price"), Sort.Order.desc("createdAt"));
        }
        if ("area_desc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.desc("area"), Sort.Order.desc("createdAt"));
        }
        if ("newest".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.desc("createdAt"));
        }
        return Sort.by(Sort.Order.desc("featured"), Sort.Order.desc("createdAt"));
    }

    private Sort adminSort(String sort) {
        if ("price_asc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.asc("price"));
        }
        if ("price_desc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.desc("price"));
        }
        if ("views".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.desc("viewCount"));
        }
        if ("title".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.asc("title"));
        }
        return Sort.by(Sort.Order.desc("createdAt"));
    }

    private String referenceFor(Long id) {
        return String.format("AI-%04d", id);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
