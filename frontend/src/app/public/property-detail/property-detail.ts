import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  PropertyDetail,
  PropertySummary,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
} from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { PropertyService } from '../../core/property.service';
import { RequestService } from '../../core/request.service';
import { SeoService } from '../../core/seo.service';
import { SettingsService } from '../../core/settings.service';
import {
  extractError,
  formatDate,
  formatPrice,
  mediaUrl,
  propertyLocation,
  propertyWhatsappMessage,
  telUrl,
  whatsappUrl,
} from '../../core/utils';
import { Icon } from '../../shared/icon';
import { PropertyCard } from '../../shared/property-card/property-card';
import { SafeUrlPipe } from '../../shared/safe-url.pipe';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-property-detail',
  imports: [RouterLink, FormsModule, Icon, PropertyCard, SafeUrlPipe, TranslatePipe],
  templateUrl: './property-detail.html',
  styleUrl: './property-detail.css',
})
export class PropertyDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);
  private readonly requestService = inject(RequestService);
  private readonly settingsService = inject(SettingsService);
  private readonly notifications = inject(NotificationService);
  private readonly seo = inject(SeoService);

  readonly settings = this.settingsService.settings;
  readonly property = signal<PropertyDetail | null>(null);
  readonly similar = signal<PropertySummary[]>([]);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly galleryIndex = signal(0);
  readonly lightboxOpen = signal(false);
  readonly submitting = signal(false);
  readonly submitted = signal(false);
  readonly requestError = signal('');
  readonly shareCopied = signal(false);

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly statusLabels = PROPERTY_STATUS_LABELS;
  protected readonly mediaUrl = mediaUrl;
  protected readonly formatPrice = formatPrice;
  protected readonly formatDate = formatDate;
  protected readonly propertyLocation = propertyLocation;
  protected readonly telUrl = telUrl;
  protected readonly whatsappUrl = whatsappUrl;

  requestModel = {
    fullName: '',
    phone: '',
    message: '',
  };

  readonly mapUrl = computed(() => {
    const property = this.property();
    if (!property) {
      return null;
    }
    if (property.latitude != null && property.longitude != null) {
      const lat = property.latitude;
      const lng = property.longitude;
      return `https://www.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
    }
    const query = [property.address, property.neighborhood, property.city]
      .filter(Boolean)
      .join(', ');
    return `https://www.google.com/maps?q=${encodeURIComponent(query + ', Tunisie')}&z=13&output=embed`;
  });

  readonly mainImage = computed(() => {
    const property = this.property();
    if (!property || !property.images.length) {
      return null;
    }
    return property.images[this.galleryIndex()] ?? property.images[0];
  });

  ngOnInit(): void {
    this.settingsService.loadPublic().subscribe({ error: () => {} });
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.notFound.set(true);
        this.loading.set(false);
        return;
      }
      this.load(id);
    });
  }

  private load(id: string): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.galleryIndex.set(0);
    this.submitted.set(false);

    this.propertyService.detail(id).subscribe({
      next: (property) => {
        this.property.set(property);
        this.loading.set(false);
        this.requestModel.message = `Bonjour, je suis intéressé(e) par le bien ${property.reference} — ${property.title}. Merci de me contacter.`;
        this.seo.update({
          title: `${property.title} — ${property.city}`,
          description: property.description.slice(0, 160),
          image: property.images[0]?.url ?? null,
          type: 'article',
        });
        this.propertyService.similar(property.id, 3).subscribe({
          next: (items) => this.similar.set(items),
          error: () => {},
        });
      },
      error: () => {
        this.loading.set(false);
        this.notFound.set(true);
        this.seo.update({
          title: 'Bien introuvable',
          description: "Ce bien n'est plus disponible.",
          noIndex: true,
        });
      },
    });
  }

  selectImage(index: number): void {
    this.galleryIndex.set(index);
  }

  openLightbox(index?: number): void {
    if (index != null) {
      this.galleryIndex.set(index);
    }
    this.lightboxOpen.set(true);
  }

  closeLightbox(): void {
    this.lightboxOpen.set(false);
  }

  nextImage(direction: number): void {
    const property = this.property();
    if (!property || property.images.length === 0) {
      return;
    }
    this.galleryIndex.update(
      (index) => (index + direction + property.images.length) % property.images.length
    );
  }

  submitRequest(): void {
    const property = this.property();
    if (!property) {
      return;
    }
    if (!this.requestModel.fullName.trim() || !this.requestModel.phone.trim()) {
      this.requestError.set(t('Merci d’indiquer votre nom et votre numéro de téléphone.'));
      return;
    }
    this.submitting.set(true);
    this.requestError.set('');
    this.requestService
      .create({
        fullName: this.requestModel.fullName.trim(),
        phone: this.requestModel.phone.trim(),
        message: this.requestModel.message.trim(),
        propertyId: property.id,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.submitted.set(true);
          this.notifications.success(t('Votre demande a bien été envoyée. Nous vous recontactons rapidement.'));
        },
        error: (error) => {
          this.submitting.set(false);
          this.requestError.set(extractError(error, "Impossible d'envoyer la demande."));
        },
      });
  }

  share(): void {
    const url = window.location.href;
    if (navigator.share) {
      void navigator.share({ title: this.property()?.title ?? 'Agence Immo', url }).catch(() => {});
      return;
    }
    void navigator.clipboard.writeText(url).then(() => {
      this.shareCopied.set(true);
      this.notifications.info(t('Lien du bien copié dans le presse-papiers.'));
      setTimeout(() => this.shareCopied.set(false), 2500);
    });
  }

  whatsappMessage(): string {
    const property = this.property();
    return property
      ? propertyWhatsappMessage(property)
      : 'Bonjour Agence Immo, je souhaite avoir des informations.';
  }
}
