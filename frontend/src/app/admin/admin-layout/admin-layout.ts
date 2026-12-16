import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AdminStateService } from '../../core/admin-state.service';
import { AuthService } from '../../core/auth.service';
import { Icon } from '../../shared/icon';
import { LanguageSwitcher } from '../../shared/language-switcher/language-switcher';
import { TranslatePipe } from '../../shared/translate.pipe';
import { t } from '../../core/language.service';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, LanguageSwitcher, TranslatePipe],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly adminState = inject(AdminStateService);

  readonly user = this.auth.user;
  readonly isManager = this.auth.isManager;
  readonly newRequests = this.adminState.newRequests;
  readonly sidebarOpen = signal(false);
  readonly pageTitle = signal('Tableau de bord');
  readonly currentDate = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  readonly initials = computed(() => {
    const name = this.user()?.fullName ?? '';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  });

  private readonly titles: Record<string, string> = {
    '/admin/tableau-de-bord': 'Tableau de bord',
    '/admin/biens': 'Gestion des biens',
    '/admin/biens/nouveau': 'Nouveau bien',
    '/admin/demandes': 'Demandes clients',
    '/admin/parametres': t("Paramètres de l'agence"),
    '/admin/comptes': 'Comptes utilisateurs',
  };

  ngOnInit(): void {
    this.auth.me().subscribe({ error: () => {} });
    this.adminState.refresh();
    this.updateTitle(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.updateTitle(event.urlAfterRedirects);
        this.sidebarOpen.set(false);
        this.adminState.refresh();
      });
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  logout(): void {
    this.auth.logout();
  }

  private updateTitle(url: string): void {
    const path = url.split('?')[0];
    if (path.startsWith('/admin/biens/') && path.endsWith('/modifier')) {
      this.pageTitle.set('Modifier le bien');
      return;
    }
    this.pageTitle.set(this.titles[path] ?? 'Espace agence');
  }
}
