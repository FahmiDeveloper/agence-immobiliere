import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Header } from '../shared/header';
import { Footer } from '../shared/footer';
import { WhatsappFab } from '../shared/whatsapp-fab';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-public-layout',
  imports: [CommonModule, RouterOutlet, Header, Footer, WhatsappFab],
  template: `
    <app-header />
    <main><router-outlet /></main>
    <app-footer />
    <app-whatsapp-fab />
  `,
})
export class PublicLayout implements OnInit {
  private api = inject(ApiService);
  ngOnInit(): void { this.api.loadAgence().subscribe({ error: () => {} }); }
}
