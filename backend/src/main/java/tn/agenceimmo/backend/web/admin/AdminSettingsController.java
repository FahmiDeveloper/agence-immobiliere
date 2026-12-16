package tn.agenceimmo.backend.web.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import tn.agenceimmo.backend.dto.settings.AgencySettingsDto;
import tn.agenceimmo.backend.service.SettingsService;

@RestController
@RequestMapping("/api/admin/settings")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('MANAGER','EMPLOYEE')")
public class AdminSettingsController {

    private final SettingsService settingsService;

    @GetMapping
    public AgencySettingsDto get() {
        return settingsService.get();
    }

    @PutMapping
    @PreAuthorize("hasRole('MANAGER')")
    public AgencySettingsDto update(@Valid @RequestBody AgencySettingsDto request) {
        return settingsService.update(request);
    }

    @PostMapping(value = "/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('MANAGER')")
    public AgencySettingsDto uploadLogo(@RequestPart("file") MultipartFile file) {
        return settingsService.updateLogo(file);
    }
}
