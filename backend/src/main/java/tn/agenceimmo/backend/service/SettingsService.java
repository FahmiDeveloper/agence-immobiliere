package tn.agenceimmo.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import tn.agenceimmo.backend.domain.AgencySettings;
import tn.agenceimmo.backend.dto.settings.AgencySettingsDto;
import tn.agenceimmo.backend.mapper.DtoMapper;
import tn.agenceimmo.backend.repository.AgencySettingsRepository;

@Service
@RequiredArgsConstructor
public class SettingsService {

    private final AgencySettingsRepository settingsRepository;
    private final DtoMapper mapper;
    private final ImageStorageService imageStorageService;

    @Transactional(readOnly = true)
    public AgencySettingsDto get() {
        return mapper.toSettings(requireSettings());
    }

    @Transactional
    public AgencySettingsDto update(AgencySettingsDto request) {
        AgencySettings settings = requireSettings();
        settings.setAgencyName(request.agencyName().trim());
        settings.setSlogan(trimToNull(request.slogan()));
        settings.setPhone(trimToNull(request.phone()));
        settings.setWhatsapp(trimToNull(request.whatsapp()));
        settings.setEmail(trimToNull(request.email()));
        settings.setAddress(trimToNull(request.address()));
        settings.setCity(trimToNull(request.city()));
        settings.setHours(trimToNull(request.hours()));
        settings.setAboutText(trimToNull(request.aboutText()));
        settings.setLogoUrl(trimToNull(request.logoUrl()));
        settings.setFacebookUrl(trimToNull(request.facebookUrl()));
        settings.setInstagramUrl(trimToNull(request.instagramUrl()));
        settings.setLatitude(request.latitude());
        settings.setLongitude(request.longitude());
        return mapper.toSettings(settings);
    }

    @Transactional
    public AgencySettingsDto updateLogo(MultipartFile file) {
        AgencySettings settings = requireSettings();
        String previous = settings.getLogoUrl();
        String url = imageStorageService.store(file, "settings");
        settings.setLogoUrl(url);
        settingsRepository.saveAndFlush(settings);
        if (previous != null && !previous.equals(url)) {
            imageStorageService.deleteQuietly(previous);
        }
        return mapper.toSettings(settings);
    }

    @Transactional(readOnly = true)
    public AgencySettings requireSettings() {
        return settingsRepository.findById(1L)
                .orElseThrow(() -> new IllegalStateException("Les parametres de l'agence ne sont pas initialises."));
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
