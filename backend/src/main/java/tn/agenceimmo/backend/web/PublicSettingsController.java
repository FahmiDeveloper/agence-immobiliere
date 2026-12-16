package tn.agenceimmo.backend.web;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.agenceimmo.backend.dto.settings.AgencySettingsDto;
import tn.agenceimmo.backend.service.SettingsService;

@RestController
@RequestMapping("/api/public/settings")
@RequiredArgsConstructor
public class PublicSettingsController {

    private final SettingsService settingsService;

    @GetMapping
    public AgencySettingsDto get() {
        return settingsService.get();
    }
}
