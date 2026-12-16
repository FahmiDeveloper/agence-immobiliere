import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsService } from '../../core/settings.service';
import { mediaUrl, telUrl, whatsappUrl } from '../../core/utils';
import { Icon } from '../icon';
import { TranslatePipe } from '../translate.pipe';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Icon, TranslatePipe],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  private readonly settingsService = inject(SettingsService);
  readonly settings = this.settingsService.settings;
  readonly year = new Date().getFullYear();
  protected readonly telUrl = telUrl;
  protected readonly whatsappUrl = whatsappUrl;
  protected readonly mediaUrl = mediaUrl;
}
