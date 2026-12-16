package tn.agenceimmo.backend.dto.dashboard;

import tn.agenceimmo.backend.dto.property.PropertySummaryDto;
import tn.agenceimmo.backend.dto.request.ClientRequestDto;

import java.util.List;

public record DashboardDto(
        long totalProperties,
        long publishedProperties,
        long draftProperties,
        long hiddenProperties,
        long availableProperties,
        long reservedProperties,
        long soldProperties,
        long rentedProperties,
        long newRequests,
        long inProgressRequests,
        long processedRequests,
        long totalRequests,
        long totalViews,
        List<PropertySummaryDto> topViewed,
        List<ClientRequestDto> recentRequests
) {
}
