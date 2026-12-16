import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/notification.service';
import { RequestService } from '../../core/request.service';
import { SeoService } from '../../core/seo.service';
import { SettingsService } from '../../core/settings.service';
import { extractError, telUrl, whatsappUrl } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { SafeUrlPipe } from '../../shared/safe-url.pipe';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-contact',
  imports: [FormsModule, RouterLink, Icon, SafeUrlPipe, TranslatePipe],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly requestService = inject(RequestService);
  private readonly notifications = inject(NotificationService);
  private readonly seo = inject(SeoService);

  readonly settings = this.settingsService.settings;
  readonly submitting = signal(false);
  readonly submitted = signal(false);
  readonly errorMessage = signal('');

  protected readonly telUrl = telUrl;
  protected readonly whatsappUrl = whatsappUrl;

  readonly mapUrl = computed(() => {
    const settings = this.settings();
    if (settings.latitude != null && settings.longitude != null) {
      return `https://www.google.com/maps?q=${settings.latitude},${settings.longitude}&z=15&output=embed`;
    }
    const query = [settings.address, settings.city].filter(Boolean).join(', ');
    return `https://www.google.com/maps?q=${encodeURIComponent(query + ', Tunisie')}&z=14&output=embed`;
  });

  form = {
    fullName: '',
    phone: '',
    message: '',
  };

  ngOnInit(): void {
    this.seo.update({
      title: t('Contact et accès'),
      description:
        t("Contactez Agence Immo à Médenine : téléphone, WhatsApp, adresse et horaires. Notre équipe vous répond pour tous vos projets immobiliers."),
      image: '/sample/hero.svg',
    });
    this.settingsService.loadPublic().subscribe({ error: () => {} });
  }

  submit(): void {
    if (!this.form.fullName.trim() || !this.form.phone.trim() || !this.form.message.trim()) {
      this.errorMessage.set(t('Merci de remplir votre nom, votre téléphone et votre message.'));
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set('');
    this.requestService
      .create({
        fullName: this.form.fullName.trim(),
        phone: this.form.phone.trim(),
        message: this.form.message.trim(),
        propertyId: null,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.submitted.set(true);
          this.notifications.success(t('Message envoyé. Nous vous répondons dans les meilleurs délais.'));
        },
        error: (error) => {
          this.submitting.set(false);
          this.errorMessage.set(extractError(error, "Impossible d'envoyer votre message."));
        },
      });
  }

  reset(): void {
    this.form = { fullName: '', phone: '', message: '' };
    this.submitted.set(false);
  }
}
