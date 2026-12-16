import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  OfferType,
  PropertySummary,
  PropertyType,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
} from '../../core/models';
import { PropertyService } from '../../core/property.service';
import { SeoService } from '../../core/seo.service';
import { Icon } from '../../shared/icon';
import { Pagination } from '../../shared/pagination';
import { PropertyCard } from '../../shared/property-card/property-card';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

interface FilterModel {
  q: string;
  offerType: OfferType | '';
  propertyType: PropertyType | '';
  city: string;
  minPrice: number | null;
  maxPrice: number | null;
  minRooms: number | null;
  sort: string;
}

@Component({
  selector: 'app-property-list',
  imports: [FormsModule, PropertyCard, Pagination, Icon, RouterLink, TranslatePipe],
  templateUrl: './property-list.html',
  styleUrl: './property-list.css',
})
export class PropertyList implements OnInit {
  private readonly propertyService = inject(PropertyService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  readonly types = PROPERTY_TYPES;
  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly cities = signal<string[]>([]);

  readonly results = signal<PropertySummary[]>([]);
  readonly loading = signal(true);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(0);
  readonly pageSize = 9;
  readonly filtersOpen = signal(false);

  filters: FilterModel = this.emptyFilters();
  activeCount = 0;

  readonly sortOptions = [
    { value: 'recent', label: t('Plus récents') },
    { value: 'price_asc', label: 'Prix croissant' },
    { value: 'price_desc', label: t('Prix décroissant') },
    { value: 'area_desc', label: 'Plus grandes surfaces' },
  ];

  ngOnInit(): void {
    this.propertyService.cities().subscribe({
      next: (meta) => this.cities.set(meta.cities),
      error: () => {},
    });

    this.route.queryParamMap.subscribe((params) => {
      this.filters = {
        q: params.get('q') ?? '',
        offerType: (params.get('offre') as OfferType) ?? '',
        propertyType: (params.get('type') as PropertyType) ?? '',
        city: params.get('ville') ?? '',
        minPrice: params.get('prixMin') ? Number(params.get('prixMin')) : null,
        maxPrice: params.get('prixMax') ? Number(params.get('prixMax')) : null,
        minRooms: params.get('pieces') ? Number(params.get('pieces')) : null,
        sort: params.get('tri') ?? 'recent',
      };
      this.activeCount = this.countActive();
      this.page.set(params.get('page') ? Number(params.get('page')) : 0);
      this.load();

      const parts: string[] = [];
      if (this.filters.offerType === 'VENTE') parts.push('à vendre');
      if (this.filters.offerType === 'LOCATION') parts.push('à louer');
      if (this.filters.propertyType) parts.push(PROPERTY_TYPE_LABELS[this.filters.propertyType].toLowerCase());
      if (this.filters.city) parts.push(`à ${this.filters.city}`);

      this.seo.update({
        title: parts.length
          ? `Biens immobiliers ${parts.join(' ')}`
          : 'Tous nos biens immobiliers',
        description:
          t('Découvrez les villas, appartements, maisons, terrains et locaux commerciaux disponibles à la vente et à la location dans le Sud tunisien.'),
        image: '/sample/apartment-1.svg',
      });
    });
  }

  load(): void {
    this.loading.set(true);
    this.propertyService
      .search({
        q: this.filters.q || undefined,
        offerType: this.filters.offerType || null,
        propertyType: this.filters.propertyType || null,
        city: this.filters.city || null,
        minPrice: this.filters.minPrice,
        maxPrice: this.filters.maxPrice,
        minRooms: this.filters.minRooms,
        sort: this.filters.sort,
        page: this.page(),
        size: this.pageSize,
      })
      .subscribe({
        next: (response) => {
          this.results.set(response.content);
          this.totalElements.set(response.totalElements);
          this.totalPages.set(response.totalPages);
          this.loading.set(false);
        },
        error: () => {
          this.results.set([]);
          this.totalElements.set(0);
          this.totalPages.set(0);
          this.loading.set(false);
        },
      });
  }

  applyFilters(): void {
    this.filtersOpen.set(false);
    void this.router.navigate(['/biens'], { queryParams: this.buildQuery(0) });
  }

  resetFilters(): void {
    this.filters = this.emptyFilters();
    void this.router.navigate(['/biens']);
  }

  removeFilter(key: keyof FilterModel): void {
    if (key === 'minPrice' || key === 'maxPrice' || key === 'minRooms') {
      this.filters[key] = null;
    } else if (key === 'offerType' || key === 'propertyType') {
      this.filters[key] = '';
    } else if (key === 'sort') {
      this.filters.sort = 'recent';
    } else {
      this.filters[key] = '';
    }
    this.applyFilters();
  }

  changeSort(value: string): void {
    this.filters.sort = value;
    void this.router.navigate(['/biens'], { queryParams: this.buildQuery(0) });
  }

  changePage(page: number): void {
    void this.router.navigate(['/biens'], { queryParams: this.buildQuery(page) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleFilters(): void {
    this.filtersOpen.update((open) => !open);
  }

  labelFor(key: keyof FilterModel): string {
    switch (key) {
      case 'q':
        return `« ${this.filters.q} »`;
      case 'offerType':
        return this.filters.offerType === 'VENTE' ? 'À vendre' : 'À louer';
      case 'propertyType':
        return this.filters.propertyType ? PROPERTY_TYPE_LABELS[this.filters.propertyType] : '';
      case 'city':
        return this.filters.city;
      case 'minPrice':
        return `Dès ${this.filters.minPrice?.toLocaleString('fr-FR')} DT`;
      case 'maxPrice':
        return `Jusqu'à ${this.filters.maxPrice?.toLocaleString('fr-FR')} DT`;
      case 'minRooms':
        return `${this.filters.minRooms}+ pièces`;
      default:
        return '';
    }
  }

  private buildQuery(page: number): Record<string, string | number> {
    const query: Record<string, string | number> = {};
    if (this.filters.q) query['q'] = this.filters.q;
    if (this.filters.offerType) query['offre'] = this.filters.offerType;
    if (this.filters.propertyType) query['type'] = this.filters.propertyType;
    if (this.filters.city) query['ville'] = this.filters.city;
    if (this.filters.minPrice != null) query['prixMin'] = this.filters.minPrice;
    if (this.filters.maxPrice != null) query['prixMax'] = this.filters.maxPrice;
    if (this.filters.minRooms != null) query['pieces'] = this.filters.minRooms;
    if (this.filters.sort && this.filters.sort !== 'recent') query['tri'] = this.filters.sort;
    if (page > 0) query['page'] = page;
    return query;
  }

  private countActive(): number {
    let count = 0;
    if (this.filters.q) count++;
    if (this.filters.offerType) count++;
    if (this.filters.propertyType) count++;
    if (this.filters.city) count++;
    if (this.filters.minPrice != null) count++;
    if (this.filters.maxPrice != null) count++;
    if (this.filters.minRooms != null) count++;
    return count;
  }

  private emptyFilters(): FilterModel {
    return {
      q: '',
      offerType: '',
      propertyType: '',
      city: '',
      minPrice: null,
      maxPrice: null,
      minRooms: null,
      sort: 'recent',
    };
  }
}
