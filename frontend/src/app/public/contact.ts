import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { ApiService } from '../core/api.service';
import { SeoService } from '../core/seo.service';
import { errorMessage } from '../core/interceptors';
import { mapsDirectionsUrl, mapsEmbedUrl, telLink, whatsappLink } from '../core/utils';

@Component({
  selector: 'app-contact',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="section">
      <div class="container">
        <p class="kicker">À propos &amp; contact</p>
        <h1>{{ agence()?.nomAgence || 'Notre agence' }}</h1>
        @if (agence()?.aPropos) { <p class="lead pre">{{ agence()!.aPropos }}</p> }

        <div class="grid cols">
          <div class="card box">
            <h3>Nos coordonnées</h3>
            @if (agence()?.adresse) { <p>📍 <strong>{{ agence()!.adresse }}</strong><br />{{ agence()?.ville }}</p> }
            @if (agence()?.telephone) { <p>📞 <a [href]="telLink(agence()!.telephone)"><strong>{{ agence()!.telephone }}</strong></a> <span class="muted" style="margin-left:6px">(cliquez pour appeler)</span></p> }
            @if (agence()?.whatsapp) { <p>💬 WhatsApp : <a [href]="whatsappLink(agence()!.whatsapp)" target="_blank" rel="noopener">{{ agence()!.whatsapp }}</a></p> }
            @if (agence()?.email) { <p>✉️ <a [href]="'mailto:' + agence()!.email">{{ agence()!.email }}</a></p> }
            <h3 style="margin-top:24px">Horaires</h3>
            <p class="pre muted">{{ agence()?.horaires || 'Horaires à venir' }}</p>
            <p><a routerLink="/biens" class="btn btn-primary btn-sm">Voir nos biens</a></p>
          </div>

          <div class="card box">
            <h3>Être rappelé par l'agence</h3>
            <p class="muted">Laissez vos coordonnées : un conseiller vous rappelle. Pour un bien précis, utilisez le formulaire sur sa fiche.</p>
            @if (sent()) {
              <div class="alert alert-success">Merci ! Votre demande a été transmise à l'agence. Nous vous rappellerons au <strong>{{ form.value.telephone }}</strong>.</div>
            } @else {
              @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
              <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
                <div class="field"><label for="nom">Votre nom *</label><input id="nom" formControlName="nom" autocomplete="name" placeholder="Ex. : Mohamed Kacem" />
                  @if (submitted() && form.controls.nom.invalid) { <span class="error">Votre nom est obligatoire.</span> }</div>
                <div class="field"><label for="tel">Votre téléphone *</label><input id="tel" formControlName="telephone" inputmode="tel" autocomplete="tel" placeholder="Ex. : 98 123 456" />
                  @if (submitted() && form.controls.telephone.invalid) { <span class="error">Un numéro valide est obligatoire.</span> }</div>
                <div class="field"><label for="msg">Votre projet</label><textarea id="msg" rows="4" formControlName="message" placeholder="Je cherche un appartement à louer à Ariana, budget 1 500 DT/mois…"></textarea></div>
                <button type="submit" class="btn btn-gold" [disabled]="sending()">{{ sending() ? 'Envoi…' : 'Envoyer ma demande' }}</button>
              </form>
            }
          </div>
        </div>

        <h2 class="mt">Nous trouver</h2>
        <div class="card map">
          <iframe title="Carte — Agence Immobilière" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
            [src]="mapSrc(agence()?.mapsQuery || agence()?.adresse)"></iframe>
        </div>
        @if (agence()?.mapsQuery || agence()?.adresse) {
          <p><a [href]="mapsDirectionsUrl(agence()?.mapsQuery || agence()?.adresse)" target="_blank" rel="noopener" class="btn btn-light btn-sm">Itinéraire Google Maps</a></p>
        }
      </div>
    </section>
  `,
  styles: [`
    .lead { font-size: 1.1rem; color: var(--muted); max-width: 78ch; }
    .pre { white-space: pre-line; }
    .cols { grid-template-columns: 1fr 1.1fr; align-items: start; margin-top: 24px; }
    .box { padding: 26px; }
    .mt { margin-top: 40px; }
    .map { padding: 0; overflow: hidden; }
    .map iframe { width: 100%; height: 360px; border: 0; display: block; }
    @media (max-width: 900px) { .cols { grid-template-columns: 1fr; } }
  `],
})
export class ContactPage implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private fb = inject(FormBuilder);
  private sanitizer = inject(DomSanitizer);
  /** URL Google Maps autorisee pour l'iframe (sinon NG0904 casse les bindings de la page). */
  mapSrc(query?: string) { return this.sanitizer.bypassSecurityTrustResourceUrl(mapsEmbedUrl(query)); }
  agence = this.api.agence;
  sent = signal(false);
  sending = signal(false);
  submitted = signal(false);
  error = signal('');
  telLink = telLink;
  whatsappLink = whatsappLink;
  mapsEmbedUrl = mapsEmbedUrl;
  mapsDirectionsUrl = mapsDirectionsUrl;

  form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(160)]],
    telephone: ['', [Validators.required, Validators.pattern(/^[+0-9][0-9\s().-]{6,19}$/)]],
    message: [''],
  });

  ngOnInit(): void {
    this.seo.set('À propos & contact', 'Présentation de l\'agence immobilière, téléphone, WhatsApp, adresse, horaires et carte Google Maps. Formulaire de rappel.');
    this.api.loadAgence().subscribe({ error: () => {} });
  }
  submit(): void {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid) return;
    this.sending.set(true);
    const v = this.form.getRawValue();
    this.api.createDemande({ nom: v.nom, telephone: v.telephone, message: v.message || undefined }).subscribe({
      next: () => { this.sending.set(false); this.sent.set(true); },
      error: (e) => { this.sending.set(false); this.error.set(errorMessage(e, 'L\'envoi a échoué. Réessayez ou appelez l\'agence.')); },
    });
  }
}
