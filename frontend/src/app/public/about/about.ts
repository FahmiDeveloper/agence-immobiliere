import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { SettingsService } from '../../core/settings.service';
import { Icon } from '../../shared/icon';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-about',
  imports: [RouterLink, Icon, TranslatePipe],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly seo = inject(SeoService);

  readonly settings = this.settingsService.settings;

  ngOnInit(): void {
    this.seo.update({
      title: t("À propos de l'agence"),
      description:
        t("Découvrez Agence Immo, agence de proximité à Médenine : expertise du Sud tunisien, transparence et accompagnement personnalisé pour vos projets immobiliers."),
      image: '/sample/house-1.svg',
    });
    this.settingsService.loadPublic().subscribe({ error: () => {} });
  }
}
