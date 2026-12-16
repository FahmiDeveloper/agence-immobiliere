import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientRequest, PageResponse, RequestStatus, REQUEST_STATUS_LABELS, REQUEST_STATUSES } from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { RequestService } from '../../core/request.service';
import { extractError, formatDateTime, mediaUrl, telUrl, whatsappUrl } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { Pagination } from '../../shared/pagination';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-request-list',
  imports: [FormsModule, Icon, Pagination, TranslatePipe],
  templateUrl: './request-list.html',
  styleUrl: './request-list.css',
})
export class AdminRequestList implements OnInit {
  private readonly requestService = inject(RequestService);
  private readonly notifications = inject(NotificationService);

  readonly statuses = REQUEST_STATUSES;
  readonly statusLabels = REQUEST_STATUS_LABELS;
  protected readonly mediaUrl = mediaUrl;
  protected readonly formatDateTime = formatDateTime;
  protected readonly telUrl = telUrl;

  readonly requests = signal<ClientRequest[]>([]);
  readonly loading = signal(true);
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly counts = signal<Record<RequestStatus, number>>({ NOUVELLE: 0, EN_COURS: 0, TRAITEE: 0 });
  readonly allRequests = signal(0);

  readonly selected = signal<ClientRequest | null>(null);
  readonly noteDraft = signal('');
  readonly savingNote = signal(false);

  readonly hasSelection = computed(() => this.selected() !== null);

  filters: { status: RequestStatus | null; q: string } = {
    status: null,
    q: '',
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.requestService
      .adminSearch({ ...this.filters, page: this.page(), size: 12 })
      .subscribe({
        next: (response: PageResponse<ClientRequest>) => {
          this.requests.set(response.content);
          this.totalPages.set(response.totalPages);
          this.totalElements.set(response.totalElements);
          this.loading.set(false);
          this.refreshCounts();
          this.syncSelected(response.content);
        },
        error: (error) => {
          this.loading.set(false);
          this.notifications.error(extractError(error, 'Impossible de charger les demandes.'));
        },
      });
  }

  private refreshCounts(): void {
    this.requestService.adminSearch({ page: 0, size: 1 }).subscribe({
      next: (response) => this.allRequests.set(response.totalElements),
      error: () => {},
    });
    this.statuses.forEach((status) => {
      this.requestService.adminSearch({ status, page: 0, size: 1 }).subscribe({
        next: (response) =>
          this.counts.update((current) => ({ ...current, [status]: response.totalElements })),
        error: () => {},
      });
    });
  }

  private syncSelected(content: ClientRequest[]): void {
    const current = this.selected();
    if (!current) {
      return;
    }
    const updated = content.find((item) => item.id === current.id);
    if (updated) {
      this.selected.set(updated);
      this.noteDraft.set(updated.privateNote ?? '');
    }
  }

  setStatusFilter(status: RequestStatus | null): void {
    this.filters.status = status;
    this.page.set(0);
    this.load();
  }

  applySearch(): void {
    this.page.set(0);
    this.load();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.load();
  }

  open(request: ClientRequest): void {
    this.selected.set(request);
    this.noteDraft.set(request.privateNote ?? '');
  }

  close(): void {
    this.selected.set(null);
    this.noteDraft.set('');
  }

  changeStatus(request: ClientRequest, status: RequestStatus): void {
    if (request.status === status) {
      return;
    }
    this.requestService.update(request.id, { status }).subscribe({
      next: (updated) => {
        this.notifications.success(`Demande marquée « ${this.statusLabels[status]} ».`);
        this.requests.update((items) => items.map((item) => (item.id === updated.id ? updated : item)));
        if (this.selected()?.id === updated.id) {
          this.selected.set(updated);
        }
        this.refreshCounts();
      },
      error: (error) => this.notifications.error(extractError(error, t('Mise à jour impossible.'))),
    });
  }

  saveNote(): void {
    const request = this.selected();
    if (!request) {
      return;
    }
    this.savingNote.set(true);
    this.requestService.update(request.id, { privateNote: this.noteDraft() }).subscribe({
      next: (updated) => {
        this.savingNote.set(false);
        this.notifications.success(t('Note privée enregistrée.'));
        this.selected.set(updated);
        this.requests.update((items) => items.map((item) => (item.id === updated.id ? updated : item)));
      },
      error: (error) => {
        this.savingNote.set(false);
        this.notifications.error(extractError(error, "Impossible d'enregistrer la note."));
      },
    });
  }

  whatsappHref(phone: string): string {
    return whatsappUrl(phone, t('Bonjour, votre demande a bien été reçue par Agence Immo. Nous revenons vers vous rapidement.'));
  }

  statusClass(status: RequestStatus): string {
    switch (status) {
      case 'NOUVELLE':
        return 'badge-info';
      case 'EN_COURS':
        return 'badge-warning';
      default:
        return 'badge-success';
    }
  }
}
