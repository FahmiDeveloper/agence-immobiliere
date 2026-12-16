import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PropertySummary, PROPERTY_STATUS_LABELS, PROPERTY_TYPE_LABELS } from '../../core/models';
import { formatPrice, mediaUrl, propertyLocation } from '../../core/utils';
import { Icon } from '../icon';
import { TranslatePipe } from '../translate.pipe';

@Component({
  selector: 'app-property-card',
  imports: [RouterLink, Icon, TranslatePipe],
  templateUrl: './property-card.html',
  styleUrl: './property-card.css',
})
export class PropertyCard {
  readonly property = input.required<PropertySummary>();
  readonly priority = input(false);

  protected readonly mediaUrl = mediaUrl;
  protected readonly formatPrice = formatPrice;
  protected readonly propertyLocation = propertyLocation;
  protected readonly typeLabels = PROPERTY_TYPE_LABELS;
  protected readonly statusLabels = PROPERTY_STATUS_LABELS;

  onImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    element.src = 'placeholder.svg';
  }
}
