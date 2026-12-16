import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Footer } from '../shared/footer/footer';
import { Header } from '../shared/header/header';
import { WhatsappFab } from '../shared/whatsapp-fab/whatsapp-fab';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, Header, Footer, WhatsappFab],
  template: `
    <app-header />
    <main>
      <router-outlet />
    </main>
    <app-footer />
    <app-whatsapp-fab />
  `,
})
export class PublicLayout {
  private readonly router = inject(Router);
  protected readonly isAdmin = signal(false);

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.isAdmin.set(event.urlAfterRedirects.startsWith('/admin')));
  }
}
