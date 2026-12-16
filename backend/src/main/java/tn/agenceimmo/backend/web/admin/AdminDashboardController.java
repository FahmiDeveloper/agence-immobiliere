package tn.agenceimmo.backend.web.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.agenceimmo.backend.dto.dashboard.DashboardDto;
import tn.agenceimmo.backend.service.DashboardService;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('MANAGER','EMPLOYEE')")
public class AdminDashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public DashboardDto dashboard() {
        return dashboardService.dashboard();
    }
}
