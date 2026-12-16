import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OfferType, PropertySummary, PropertyType, PROPERTY_TYPES, PROPERTY_TYPE_LABELS } from '../../core/models';
import { PropertyService } from '../../core/property.service';
import { SettingsService } from '../../core/settings.service';
import { SeoService } from '../../core/seo.service';
import { Icon } from '../../shared/icon';
import { PropertyCard } from '../../shared/property-card/property-card';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule, Icon, PropertyCard, TranslatePipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly propertyService = inject(PropertyService);
  private readonly settingsService = inject(SettingsService);
  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);

  readonly settings = this.settingsService.settings;
  readonly featured = signal<PropertySummary[]>([]);
  readonly loading = signal(true);
  readonly cities = signal<string[]>([]);

  readonly searchOfferType: OfferType = 'VENTE';
  readonly types = PROPERTY_TYPES;
  readonly typeLabels = PROPERTY_TYPE_LABELS;

  searchModel = {
    offerType: 'VENTE' as OfferType,
    propertyType: '' as PropertyType | '',
    city: '',
    maxPrice: null as number | null,
    minRooms: null as number | null,
  };

  ngOnInit(): void {
    this.seo.update({
      title: t('Agence immobilière à Médenine — vente et location dans le Sud tunisien'),
      description:
        t("Agence Immo vous accompagne dans l'achat, la vente et la location de biens immobiliers à Médenine, Djerba, Zarzis et Ben Gardane. Villas, appartements, terrains et locaux commerciaux."),
      image: '/sample/hero.svg',
    });
    this.settingsService.loadPublic().subscribe({ error: () => {} });
    this.propertyService.featured(6).subscribe({
      next: (items) => {
        this.featured.set(items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.propertyService.cities().subscribe({
      next: (meta) => this.cities.set(meta.cities),
      error: () => {},
    });
  }

  setOfferType(offerType: OfferType): void {
    this.searchModel.offerType = offerType;
  }

  submitSearch(): void {
    const queryParams: Record<string, string | number> = {
      offre: this.searchModel.offerType,
    };
    if (this.searchModel.propertyType) {
      queryParams['type'] = this.searchModel.propertyType;
    }
    if (this.searchModel.city) {
      queryParams['ville'] = this.searchModel.city;
    }
    if (this.searchModel.maxPrice) {
      queryParams['prixMax'] = this.searchModel.maxPrice;
    }
    if (this.searchModel.minRooms) {
      queryParams['pieces'] = this.searchModel.minRooms;
    }
    void this.router.navigate(['/biens'], { queryParams });
  }
}
