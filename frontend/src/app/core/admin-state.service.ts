import { Injectable, inject, signal } from '@angular/core';
import { DashboardService } from './admin.service';

@Injectable({ providedIn: 'root' })
export class AdminStateService {
  private readonly dashboardService = inject(DashboardService);
  readonly newRequests = signal(0);

  refresh(): void {
    this.dashboardService.get().subscribe({
      next: (dashboard) => this.newRequests.set(dashboard.newRequests),
      error: () => {},
    });
  }
}
