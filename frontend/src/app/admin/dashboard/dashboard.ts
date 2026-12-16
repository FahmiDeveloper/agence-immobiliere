import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/admin.service';
import { AuthService } from '../../core/auth.service';
import {
  Dashboard,
  PROPERTY_STATUS_LABELS,
  REQUEST_STATUS_LABELS,
} from '../../core/models';
import { formatDateTime, formatPrice, mediaUrl } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, Icon, TranslatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardPage implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly auth = inject(AuthService);

  readonly user = this.auth.user;
  readonly dashboard = signal<Dashboard | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);

  protected readonly mediaUrl = mediaUrl;
  protected readonly formatPrice = formatPrice;
  protected readonly formatDateTime = formatDateTime;
  protected readonly statusLabels = PROPERTY_STATUS_LABELS;
  protected readonly requestLabels = REQUEST_STATUS_LABELS;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.dashboardService.get().subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }

  greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return t('Bonjour');
    if (hour < 18) return t('Bon après-midi');
    return 'Bonsoir';
  }
}
