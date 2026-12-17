import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  COMMON_FEATURES,
  OfferType,
  PropertyAdmin,
  PropertyImage,
  PropertyStatus,
  PropertyType,
  PROPERTY_STATUSES,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
} from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { PropertyService } from '../../core/property.service';
import { extractError, formatPrice, mediaUrl } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { SafeUrlPipe } from '../../shared/safe-url.pipe';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-property-form',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, Icon, SafeUrlPipe, TranslatePipe],
  templateUrl: './property-form.html',
  styleUrl: './property-form.css',
})
export class PropertyForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly propertyService = inject(PropertyService);
  private readonly notifications = inject(NotificationService);

  readonly types = PROPERTY_TYPES;
  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly statuses = PROPERTY_STATUSES;
  readonly statusLabels = PROPERTY_STATUS_LABELS;
  readonly commonFeatures = COMMON_FEATURES;

  readonly propertyId = signal<number | null>(null);
  readonly property = signal<PropertyAdmin | null>(null);
  readonly images = signal<PropertyImage[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly uploading = signal(false);
  readonly draggingIndex = signal<number | null>(null);
  readonly customFeature = signal('');
  readonly errorMessage = signal('');

  readonly isEdit = computed(() => this.propertyId() !== null);
  readonly maxImages = 15;
  protected readonly mediaUrl = mediaUrl;
  protected readonly formatPrice = formatPrice;

  readonly preview = signal({
    title: '',
    price: 0,
    city: '',
    neighborhood: '',
    address: '',
    latitude: null as number | null,
    longitude: null as number | null,
    offerType: 'VENTE' as OfferType,
    propertyType: 'APPARTEMENT' as PropertyType,
  });

  readonly mapUrl = computed(() => {
    const value = this.preview();
    if (value.latitude != null && value.longitude != null) {
      return `https://www.google.com/maps?q=${value.latitude},${value.longitude}&z=15&output=embed`;
    }
    const query = [value.address, value.neighborhood, value.city]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(', ');
    if (!query) {
      return 'https://www.google.com/maps?q=Tunisie&z=6&output=embed';
    }
    return `https://www.google.com/maps?q=${encodeURIComponent(query + ', Tunisie')}&z=13&output=embed`;
  });

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(180)]],
    description: ['', [Validators.required, Validators.minLength(30)]],
    offerType: ['VENTE' as OfferType, Validators.required],
    propertyType: ['APPARTEMENT' as PropertyType, Validators.required],
    status: ['DISPONIBLE' as PropertyStatus, Validators.required],
    price: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    area: this.fb.control<number | null>(null, [Validators.min(0)]),
    rooms: this.fb.control<number | null>(null, [Validators.min(0)]),
    bedrooms: this.fb.control<number | null>(null, [Validators.min(0)]),
    bathrooms: this.fb.control<number | null>(null, [Validators.min(0)]),
    city: ['', [Validators.required, Validators.maxLength(100)]],
    neighborhood: [''],
    address: [''],
    latitude: this.fb.control<number | null>(null),
    longitude: this.fb.control<number | null>(null),
    features: this.fb.nonNullable.control<string[]>([]),
    published: false,
    hidden: false,
    featured: false,
  });

  constructor() {
    this.form.valueChanges.subscribe(() => this.updatePreview());
  }

  ngOnInit(): void {
    this.updatePreview();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (!Number.isFinite(id)) {
        void this.router.navigate(['/admin/biens']);
        return;
      }
      this.propertyId.set(id);
      this.loadProperty(id);
    }
  }

  loadProperty(id: number): void {
    this.loading.set(true);
    this.propertyService.adminGet(id).subscribe({
      next: (property) => {
        this.property.set(property);
        this.images.set(property.images);
        this.form.patchValue({
          title: property.title,
          description: property.description,
          offerType: property.offerType,
          propertyType: property.propertyType,
          status: property.status,
          price: property.price,
          area: property.area,
          rooms: property.rooms,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          city: property.city,
          neighborhood: property.neighborhood ?? '',
          address: property.address ?? '',
          latitude: property.latitude,
          longitude: property.longitude,
          features: property.features,
          published: property.published,
          hidden: property.hidden,
          featured: property.featured,
        });
        this.loading.set(false);
        this.updatePreview();
      },
      error: (error) => {
        this.loading.set(false);
        this.notifications.error(extractError(error, 'Impossible de charger ce bien.'));
        void this.router.navigate(['/admin/biens']);
      },
    });
  }

  isFeatureSelected(feature: string): boolean {
    return this.form.controls.features.value.includes(feature);
  }

  toggleFeature(feature: string): void {
    const current = this.form.controls.features.value;
    this.form.controls.features.setValue(
      current.includes(feature) ? current.filter((item) => item !== feature) : [...current, feature]
    );
  }

  addCustomFeature(): void {
    const value = this.customFeature().trim();
    if (!value) {
      return;
    }
    const current = this.form.controls.features.value;
    if (!current.some((item) => item.toLowerCase() === value.toLowerCase())) {
      this.form.controls.features.setValue([...current, value]);
    }
    this.customFeature.set('');
  }

  removeFeature(feature: string): void {
    this.form.controls.features.setValue(
      this.form.controls.features.value.filter((item) => item !== feature)
    );
  }

  submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set(t('Merci de compléter correctement les champs obligatoires.'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const value = this.form.getRawValue();
    const payload = {
      title: value.title!.trim(),
      description: value.description!.trim(),
      offerType: value.offerType!,
      propertyType: value.propertyType!,
      status: value.status!,
      price: value.price!,
      area: value.area,
      rooms: value.rooms,
      bedrooms: value.bedrooms,
      bathrooms: value.bathrooms,
      city: value.city!.trim(),
      neighborhood: value.neighborhood?.trim() || null,
      address: value.address?.trim() || null,
      latitude: value.latitude,
      longitude: value.longitude,
      features: value.features ?? [],
      published: value.published ?? false,
      hidden: value.hidden ?? false,
      featured: value.featured ?? false,
    };

    this.saving.set(true);
    const id = this.propertyId();
    const request = id
      ? this.propertyService.update(id, payload)
      : this.propertyService.create(payload);

    request.subscribe({
      next: (property) => {
        this.saving.set(false);
        this.notifications.success(id ? t('Bien mis à jour.') : t('Bien créé. Vous pouvez maintenant ajouter des photos.'));
        if (!id) {
          void this.router.navigate(['/admin/biens', property.id, 'modifier']);
        } else {
          this.property.set(property);
          this.images.set(property.images);
        }
      },
      error: (error) => {
        this.saving.set(false);
        this.errorMessage.set(extractError(error, t("L'enregistrement a échoué.")));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }

  uploadImages(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    const id = this.propertyId();
    if (!id || !files.length) {
      return;
    }

    const remaining = this.maxImages - this.images().length;
    if (remaining <= 0) {
      this.notifications.error('Un bien ne peut pas contenir plus de 15 photos.');
      return;
    }

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    const selected = files.slice(0, remaining);
    const invalid = selected.find((file) => !allowed.includes(file.type) || file.size > 8 * 1024 * 1024);

    if (invalid || selected.length < files.length) {
      this.notifications.error(
        selected.length < files.length
          ? `Il ne reste de la place que pour ${remaining} photo${remaining > 1 ? 's' : ''} supplémentaire${remaining > 1 ? 's' : ''}.`
          : t('Formats acceptés : JPG, PNG, WEBP, GIF, AVIF — 8 Mo maximum par photo.')
      );
      return;
    }

    this.uploading.set(true);
    this.uploadSequentially(id, selected, 0, 0);
  }

  private uploadSequentially(id: number, files: File[], index: number, success: number): void {
    if (index >= files.length) {
      this.uploading.set(false);
      if (success > 0) {
        this.notifications.success(`${success} photo${success > 1 ? 's' : ''} ajoutée${success > 1 ? 's' : ''}.`);
        this.reloadImages(id);
      }
      return;
    }
    this.propertyService.uploadImage(id, files[index]).subscribe({
      next: () => this.uploadSequentially(id, files, index + 1, success + 1),
      error: (error) => {
        this.notifications.error(extractError(error, `Échec de l'envoi de « ${files[index].name} ».`));
        this.uploadSequentially(id, files, index + 1, success);
      },
    });
  }

  private reloadImages(id: number): void {
    this.propertyService.adminGet(id).subscribe({
      next: (property) => {
        this.property.set(property);
        this.images.set(property.images);
      },
      error: () => {},
    });
  }

  deleteImage(image: PropertyImage): void {
    const id = this.propertyId();
    if (!id) {
      return;
    }
    if (!window.confirm('Supprimer cette photo ?')) {
      return;
    }
    this.propertyService.deleteImage(id, image.id).subscribe({
      next: () => {
        this.images.update((items) => items.filter((item) => item.id !== image.id));
        this.notifications.success(t('Photo supprimée.'));
      },
      error: (error) => this.notifications.error(extractError(error, 'Suppression impossible.')),
    });
  }

  setAsMain(index: number): void {
    if (index === 0) {
      return;
    }
    const reordered = [...this.images()];
    const [item] = reordered.splice(index, 1);
    reordered.unshift(item);
    this.persistOrder(reordered);
  }

  moveImage(index: number, direction: number): void {
    const target = index + direction;
    const items = this.images();
    if (target < 0 || target >= items.length) {
      return;
    }
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    this.persistOrder(reordered);
  }

  onDragStart(index: number): void {
    this.draggingIndex.set(index);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDrop(index: number): void {
    const from = this.draggingIndex();
    this.draggingIndex.set(null);
    if (from == null || from === index) {
      return;
    }
    const reordered = [...this.images()];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(index, 0, moved);
    this.persistOrder(reordered);
  }

  private persistOrder(images: PropertyImage[]): void {
    const id = this.propertyId();
    if (!id) {
      return;
    }
    this.images.set(images);
    this.propertyService.reorderImages(id, images.map((image) => image.id)).subscribe({
      next: (result) => {
        this.images.set(result);
        this.notifications.success(t("Ordre des photos enregistré. La première photo est l'image principale."));
      },
      error: (error) => {
        this.notifications.error(extractError(error, "Impossible d'enregistrer l'ordre des photos."));
        this.reloadImages(id);
      },
    });
  }

  private updatePreview(): void {
    const value = this.form.getRawValue();
    this.preview.set({
      title: value.title || '',
      price: value.price ?? 0,
      city: value.city || '',
      neighborhood: value.neighborhood || '',
      address: value.address || '',
      latitude: value.latitude,
      longitude: value.longitude,
      offerType: value.offerType ?? 'VENTE',
      propertyType: value.propertyType ?? 'APPARTEMENT',
    });
  }
}
