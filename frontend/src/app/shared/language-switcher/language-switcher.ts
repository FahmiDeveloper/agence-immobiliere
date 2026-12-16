import { Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { Language } from '../../core/translations';

import { TranslatePipe } from '../translate.pipe';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './language-switcher.html',
  styleUrl: './language-switcher.css',
})
export class LanguageSwitcher {
  private readonly languageService = inject(LanguageService);

  readonly options = this.languageService.options;
  readonly current = this.languageService.language;
  readonly shortLabel = computed(
    () => this.options.find((option) => option.code === this.current())?.short ?? 'FR'
  );

  change(event: Event): void {
    this.languageService.setLanguage((event.target as HTMLSelectElement).value as Language);
  }
}
