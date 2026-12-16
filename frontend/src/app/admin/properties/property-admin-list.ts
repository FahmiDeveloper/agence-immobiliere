import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { AdminPropertyFilters, PropertyAdmin, PropertyStatus, PROPERTY_STATUS_LABELS, PROPERTY_TYPE_LABELS } from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { PropertyService } from '../../core/property.service';
import { AuthService } from '../../core/auth.service';
import { extractError, formatPrice, mediaUrl } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { Pagination } from '../../shared/pagination';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-admin-property-list',
  imports: [FormsModule, RouterLink, Icon, Pagination, TranslatePipe],
  templateUrl: './property-admin-list.html',
  styleUrl: './property-admin-list.css',
})
export class AdminPropertyList implements OnInit {
  private readonly propertyService = inject(PropertyService);
  private readonly notifications = inject(NotificationService);
  private readonly auth = inject(AuthService);

  readonly isManager = this.auth.isManager;
  readonly properties = signal<PropertyAdmin[]>([]);
  readonly loading = signal(true);
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly busyId = signal<number | null>(null);

  readonly statusLabels = PROPERTY_STATUS_LABELS;
  readonly typeLabels = PROPERTY_TYPE_LABELS;
  protected readonly mediaUrl = mediaUrl;
  protected readonly formatPrice = formatPrice;

  readonly statusOptions = Object.entries(PROPERTY_STATUS_LABELS) as [PropertyStatus, string][];

  filters: AdminPropertyFilters = {
    q: '',
    status: null,
    offerType: null,
    published: null,
    hidden: null,
    sort: 'recent',
    page: 0,
    size: 12,
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.propertyService
      .adminSearch({
        ...this.filters,
        page: this.page(),
        size: 12,
      })
      .subscribe({
        next: (response) => {
          this.properties.set(response.content);
          this.totalPages.set(response.totalPages);
          this.totalElements.set(response.totalElements);
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.notifications.error(extractError(error, 'Impossible de charger les biens.'));
        },
      });
  }

  applyFilters(): void {
    this.page.set(0);
    this.load();
  }

  resetFilters(): void {
    this.filters = {
      q: '',
      status: null,
      offerType: null,
      published: null,
      hidden: null,
      sort: 'recent',
      page: 0,
      size: 12,
    };
    this.page.set(0);
    this.load();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.load();
  }

  togglePublished(property: PropertyAdmin): void {
    this.runAction(property.id, this.propertyService.updateFlags(property.id, { published: !property.published }), property.published ? t('Bien dépublié.') : t('Bien publié.'));
  }

  toggleFeatured(property: PropertyAdmin): void {
    this.runAction(property.id, this.propertyService.updateFlags(property.id, { featured: !property.featured }), property.featured ? t('Bien retiré de la une.') : t('Bien mis à la une.'));
  }

  toggleHidden(property: PropertyAdmin): void {
    this.runAction(property.id, this.propertyService.updateFlags(property.id, { hidden: !property.hidden }), property.hidden ? t('Bien de nouveau visible.') : t('Bien masqué du site.'));
  }

  changeStatus(property: PropertyAdmin, status: PropertyStatus): void {
    if (property.status === status) {
      return;
    }
    this.runAction(property.id, this.propertyService.updateStatus(property.id, status), t('Statut mis à jour.'));
  }

  delete(property: PropertyAdmin): void {
    const confirmed = window.confirm(
      `Supprimer définitivement « ${property.title} » ?\n\nCette action supprime aussi ses photos et est irréversible.`
    );
    if (!confirmed) {
      return;
    }
    this.runAction(
      property.id,
      this.propertyService.delete(property.id),
      t('Bien supprimé définitivement.')
    );
  }

  private runAction(
    id: number,
    action: Observable<unknown>,
    successMessage: string
  ): void {
    this.busyId.set(id);
    action.subscribe({
      next: () => {
        this.busyId.set(null);
        this.notifications.success(successMessage);
        this.load();
      },
      error: (error) => {
        this.busyId.set(null);
        this.notifications.error(extractError(error, t("L'action n'a pas pu être effectuée.")));
      },
    });
  }
}
