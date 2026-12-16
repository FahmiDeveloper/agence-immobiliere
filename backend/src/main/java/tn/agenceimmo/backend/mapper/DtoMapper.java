package tn.agenceimmo.backend.mapper;

import org.springframework.stereotype.Component;
import tn.agenceimmo.backend.domain.AgencySettings;
import tn.agenceimmo.backend.domain.AppUser;
import tn.agenceimmo.backend.domain.ClientRequest;
import tn.agenceimmo.backend.domain.Property;
import tn.agenceimmo.backend.domain.PropertyImage;
import tn.agenceimmo.backend.dto.auth.UserDto;
import tn.agenceimmo.backend.dto.property.PropertyAdminDto;
import tn.agenceimmo.backend.dto.property.PropertyDetailDto;
import tn.agenceimmo.backend.dto.property.PropertyImageDto;
import tn.agenceimmo.backend.dto.property.PropertySummaryDto;
import tn.agenceimmo.backend.dto.request.ClientRequestDto;
import tn.agenceimmo.backend.dto.settings.AgencySettingsDto;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

@Component
public class DtoMapper {

    public UserDto toUser(AppUser user) {
        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getCreatedAt()
        );
    }

    public PropertySummaryDto toSummary(Property property) {
        PropertyImage main = property.getMainImage();
        return new PropertySummaryDto(
                property.getId(),
                property.getReference(),
                property.getTitle(),
                property.getOfferType(),
                property.getPropertyType(),
                property.getStatus(),
                property.getPrice(),
                property.getArea(),
                property.getRooms(),
                property.getBedrooms(),
                property.getBathrooms(),
                property.getCity(),
                property.getNeighborhood(),
                main == null ? null : main.getUrl(),
                property.isFeatured(),
                property.getViewCount(),
                property.getCreatedAt()
        );
    }

    public PropertyDetailDto toDetail(Property property) {
        return new PropertyDetailDto(
                property.getId(),
                property.getReference(),
                property.getTitle(),
                property.getDescription(),
                property.getOfferType(),
                property.getPropertyType(),
                property.getStatus(),
                property.getPrice(),
                property.getArea(),
                property.getRooms(),
                property.getBedrooms(),
                property.getBathrooms(),
                property.getCity(),
                property.getNeighborhood(),
                property.getAddress(),
                property.getLatitude(),
                property.getLongitude(),
                splitFeatures(property.getFeatures()),
                property.getImages().stream().map(this::toImage).toList(),
                property.isFeatured(),
                property.getViewCount(),
                property.getCreatedAt(),
                property.getUpdatedAt()
        );
    }

    public PropertyAdminDto toAdmin(Property property) {
        return new PropertyAdminDto(
                property.getId(),
                property.getReference(),
                property.getTitle(),
                property.getDescription(),
                property.getOfferType(),
                property.getPropertyType(),
                property.getStatus(),
                property.getPrice(),
                property.getArea(),
                property.getRooms(),
                property.getBedrooms(),
                property.getBathrooms(),
                property.getCity(),
                property.getNeighborhood(),
                property.getAddress(),
                property.getLatitude(),
                property.getLongitude(),
                splitFeatures(property.getFeatures()),
                property.getImages().stream().map(this::toImage).toList(),
                property.isPublished(),
                property.isHidden(),
                property.isFeatured(),
                property.getViewCount(),
                property.getCreatedAt(),
                property.getUpdatedAt()
        );
    }

    public PropertyImageDto toImage(PropertyImage image) {
        return new PropertyImageDto(image.getId(), image.getUrl(), image.getPosition());
    }

    public ClientRequestDto toRequest(ClientRequest request) {
        Property property = request.getProperty();
        PropertyImage main = property == null ? null : property.getMainImage();
        return new ClientRequestDto(
                request.getId(),
                property == null ? null : property.getId(),
                property == null ? null : property.getTitle(),
                property == null ? null : property.getReference(),
                main == null ? null : main.getUrl(),
                request.getFullName(),
                request.getPhone(),
                request.getMessage(),
                request.getStatus(),
                request.getPrivateNote(),
                request.getCreatedAt(),
                request.getUpdatedAt()
        );
    }

    public AgencySettingsDto toSettings(AgencySettings settings) {
        return new AgencySettingsDto(
                settings.getAgencyName(),
                settings.getSlogan(),
                settings.getPhone(),
                settings.getWhatsapp(),
                settings.getEmail(),
                settings.getAddress(),
                settings.getCity(),
                settings.getHours(),
                settings.getAboutText(),
                settings.getLogoUrl(),
                settings.getFacebookUrl(),
                settings.getInstagramUrl(),
                settings.getLatitude(),
                settings.getLongitude(),
                settings.getUpdatedAt()
        );
    }

    public List<String> splitFeatures(String features) {
        if (features == null || features.isBlank()) {
            return List.of();
        }
        return Arrays.stream(features.split(","))
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .toList();
    }

    public String joinFeatures(List<String> features) {
        if (features == null || features.isEmpty()) {
            return null;
        }
        return features.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .distinct()
                .reduce((left, right) -> left + "," + right)
                .orElse(null);
    }
}
