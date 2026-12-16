import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AgencySettings } from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { SettingsService } from '../../core/settings.service';
import { AuthService } from '../../core/auth.service';
import { extractError, mediaUrl } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-settings',
  imports: [FormsModule, Icon, TranslatePipe],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class AdminSettings implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly notifications = inject(NotificationService);
  private readonly auth = inject(AuthService);

  readonly isManager = this.auth.isManager;
  readonly form = signal<AgencySettings | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly uploadingLogo = signal(false);
  readonly errorMessage = signal('');

  protected readonly mediaUrl = mediaUrl;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.settingsService.loadAdmin().subscribe({
      next: (settings) => {
        this.form.set({ ...settings });
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.notifications.error(extractError(error, t("Impossible de charger les paramètres.")));
      },
    });
  }

  save(): void {
    const data = this.form();
    if (!data || !this.isManager()) {
      return;
    }
    if (!data.agencyName?.trim()) {
      this.errorMessage.set("Le nom de l'agence est obligatoire.");
      return;
    }
    this.saving.set(true);
    this.errorMessage.set('');
    this.settingsService.update(data).subscribe({
      next: (settings) => {
        this.form.set({ ...settings });
        this.saving.set(false);
        this.notifications.success(t('Paramètres enregistrés. Le site public est mis à jour.'));
      },
      error: (error) => {
        this.saving.set(false);
        this.errorMessage.set(extractError(error, t("L'enregistrement a échoué.")));
      },
    });
  }

  uploadLogo(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || !this.isManager()) {
      return;
    }
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      this.notifications.error('Choisissez une image de 8 Mo maximum.');
      return;
    }
    this.uploadingLogo.set(true);
    this.settingsService.uploadLogo(file).subscribe({
      next: (settings) => {
        this.form.set({ ...settings });
        this.uploadingLogo.set(false);
        this.notifications.success(t('Logo mis à jour.'));
      },
      error: (error) => {
        this.uploadingLogo.set(false);
        this.notifications.error(extractError(error, "Impossible d'envoyer le logo."));
      },
    });
  }

  removeLogo(): void {
    const data = this.form();
    if (!data || !this.isManager()) {
      return;
    }
    this.form.set({ ...data, logoUrl: null });
  }
}
