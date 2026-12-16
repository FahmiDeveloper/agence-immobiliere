import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthUser } from '../../core/models';
import { DashboardService } from '../../core/admin.service';
import { NotificationService } from '../../core/notification.service';
import { extractError, formatDate } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-admin-users',
  imports: [FormsModule, Icon, TranslatePipe],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class AdminUsers implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly notifications = inject(NotificationService);

  readonly users = signal<AuthUser[]>([]);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly showForm = signal(false);
  readonly errorMessage = signal('');
  /** Cahier des charges : 2 comptes maximum au total (gérant + un employé). */
  readonly limitReached = computed(() => this.users().length >= 2);

  protected readonly formatDate = formatDate;

  form = {
    fullName: '',
    email: '',
    password: '',
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.dashboardService.users().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.notifications.error(extractError(error, 'Impossible de charger les comptes.'));
      },
    });
  }

  toggleForm(): void {
    if (this.limitReached() && !this.showForm()) {
      return;
    }
    this.showForm.update((open) => !open);
    this.errorMessage.set('');
    if (!this.showForm()) {
      this.resetForm();
    }
  }

  submit(): void {
    this.errorMessage.set('');
    if (!this.form.fullName.trim() || !this.form.email.trim() || this.form.password.length < 8) {
      this.errorMessage.set(t('Renseignez le nom, un e-mail valide et un mot de passe de 8 caractères minimum.'));
      return;
    }
    this.submitting.set(true);
    this.dashboardService
      .createEmployee({
        fullName: this.form.fullName.trim(),
        email: this.form.email.trim(),
        password: this.form.password,
      })
      .subscribe({
        next: (user) => {
          this.submitting.set(false);
          this.users.update((items) => [...items, user]);
          this.showForm.set(false);
          this.resetForm();
          this.notifications.success(`Compte créé pour ${user.fullName}.`);
        },
        error: (error) => {
          this.submitting.set(false);
          this.errorMessage.set(extractError(error, t('Création du compte impossible.')));
        },
      });
  }

  deleteUser(user: AuthUser): void {
    if (user.role === 'MANAGER') {
      return;
    }
    const confirmed = window.confirm(
      `Supprimer le compte employé « ${user.fullName} » ?\n\nL’employé ne pourra plus se connecter à l’espace d’administration.`
    );
    if (!confirmed) {
      return;
    }
    this.dashboardService.deleteUser(user.id).subscribe({
      next: () => {
        this.users.update((items) => items.filter((item) => item.id !== user.id));
        this.showForm.set(false);
        this.resetForm();
        this.notifications.success(`Compte de ${user.fullName} supprimé.`);
      },
      error: (error) => {
        this.notifications.error(extractError(error, t('Suppression du compte impossible.')));
      },
    });
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  private resetForm(): void {
    this.form = { fullName: '', email: '', password: '' };
  }
}
