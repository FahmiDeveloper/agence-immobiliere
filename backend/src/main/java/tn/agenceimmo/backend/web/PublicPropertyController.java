package tn.agenceimmo.backend.web;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tn.agenceimmo.backend.domain.OfferType;
import tn.agenceimmo.backend.domain.PropertyType;
import tn.agenceimmo.backend.dto.PageResponse;
import tn.agenceimmo.backend.dto.property.FiltersMetaDto;
import tn.agenceimmo.backend.dto.property.PropertyDetailDto;
import tn.agenceimmo.backend.dto.property.PropertySummaryDto;
import tn.agenceimmo.backend.service.PropertyService;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/public/properties")
@RequiredArgsConstructor
public class PublicPropertyController {

    private final PropertyService propertyService;

    @GetMapping
    public PageResponse<PropertySummaryDto> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) OfferType offerType,
            @RequestParam(required = false) PropertyType propertyType,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minRooms,
            @RequestParam(required = false, defaultValue = "recent") String sort,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "12") int size
    ) {
        return propertyService.publicSearch(
                q, offerType, propertyType, city, minPrice, maxPrice, minRooms, sort, page, size
        );
    }

    @GetMapping("/featured")
    public List<PropertySummaryDto> featured(@RequestParam(required = false, defaultValue = "6") int limit) {
        return propertyService.featured(limit);
    }

    @GetMapping("/filters")
    public FiltersMetaDto filters() {
        return propertyService.filtersMeta();
    }

    @GetMapping("/{idOrReference}")
    public PropertyDetailDto detail(@PathVariable String idOrReference) {
        return propertyService.publicDetail(idOrReference);
    }

    @GetMapping("/{id}/similar")
    public List<PropertySummaryDto> similar(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "3") int limit
    ) {
        return propertyService.similar(id, limit);
    }
}
