import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SettingsService } from '../../core/settings.service';
import { mediaUrl, telUrl } from '../../core/utils';
import { Icon } from '../icon';
import { LanguageSwitcher } from '../language-switcher/language-switcher';
import { TranslatePipe } from '../translate.pipe';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Icon, LanguageSwitcher, TranslatePipe],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private readonly settingsService = inject(SettingsService);
  readonly settings = this.settingsService.settings;
  readonly menuOpen = signal(false);
  readonly scrolled = signal(false);

  protected readonly telUrl = telUrl;
  protected readonly mediaUrl = mediaUrl;

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 24);
  }

  toggleMenu(): void {
    this.menuOpen.update((value) => !value);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
