import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ApiService } from '../core/api.service';
import { Bien, STATUT_BIEN_LABELS, TYPE_BIEN_LABELS } from '../core/models';
import { BienCard } from '../shared/bien-card';
import { SeoService } from '../core/seo.service';
import { errorMessage } from '../core/interceptors';
import { assetUrl, bienMapQuery, facebookShareLink, formatPrix, mapsDirectionsUrl, mapsEmbedUrl, telLink, whatsappLink, whatsappShareLink } from '../core/utils';

@Component({
  selector: 'app-bien-detail',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, BienCard],
  template: `
    @if (bien(); as b) {
      <section class="section top">
        <div class="container">
          <p><a routerLink="/biens">← Tous nos biens</a> <span class="muted">· Réf. {{ b.reference }}</span></p>

          @if (b.statut === 'VENDU' || b.statut === 'LOUE') {
            <div class="alert alert-info">Ce bien a été <strong>{{ labels[b.statut].toLowerCase() }}</strong>. Contactez l'agence : nous avons sûrement un bien similaire disponible.</div>
          }

          <div class="headrow">
            <div>
              <h1>{{ b.titre }}</h1>
              <p class="loc">📍 {{ b.quartier }}<span class="sep">•</span>{{ b.ville }}<span class="sep">•</span>{{ typeLabels[b.typeBien] }}<span class="sep">•</span>{{ b.typeOffre === 'VENTE' ? 'À vendre' : 'À louer' }}</p>
            </div>
            <div class="prixbox"><span class="prix">{{ formatPrix(b) }}</span>
              <span class="badge" [class.st-dispo]="b.statut==='DISPONIBLE'" [class.st-reserve]="b.statut==='RESERVE'" [class.st-vendu]="b.statut==='VENDU'" [class.st-loue]="b.statut==='LOUE'">{{ labels[b.statut] }}</span></div>
          </div>

          <!-- Galerie -->
          @if (b.photos.length) {
            <div class="gallery">
              <button type="button" class="main-photo" (click)="openLightbox(0)" aria-label="Voir les photos en plein écran">
                <img [src]="assetUrl(mainPhoto()?.imageUrl)" [alt]="b.titre" (error)="onImgError($event)" />
                <span class="zoom-hint">🔍 {{ b.photos.length }} photo(s) — plein écran</span>
              </button>
              <div class="thumbs">
                @for (p of b.photos.slice(0, 4); track p.id; let i = $index) {
                  <button type="button" class="thumb" (click)="selectPhoto(i)"><img [src]="assetUrl(p.imageUrl)" [alt]="'Photo ' + (i + 1)" loading="lazy" (error)="onImgError($event)" /></button>
                }
              </div>
            </div>
          }

          <div class="grid cols">
            <div>
              <h2>Caractéristiques</h2>
              <ul class="specgrid">
                @if (b.surface) { <li><strong>{{ b.surface }} m²</strong><span>Surface</span></li> }
                @if (b.nbPieces) { <li><strong>{{ b.nbPieces }}</strong><span>Pièces</span></li> }
                @if (b.chambres) { <li><strong>{{ b.chambres }}</strong><span>Chambres</span></li> }
                @if (b.sallesDeBain) { <li><strong>{{ b.sallesDeBain }}</strong><span>Salle(s) de bain</span></li> }
                @if (b.etage) { <li><strong>{{ b.etage }}</strong><span>Étage</span></li> }
                <li><strong>{{ b.reference }}</strong><span>Référence</span></li>
              </ul>

              @if (b.description) { <h2>Description</h2><p class="pre muted-dark">{{ b.description }}</p> }
              @if (equipements().length) {
                <h2>Équipements</h2>
                <ul class="equip">
                  @for (e of equipements(); track e) { <li>{{ e }}</li> }
                </ul>
              }

              <h2>Localisation</h2>
              <div class="card map">
                <iframe title="Carte du bien" loading="lazy" referrerpolicy="no-referrer-when-downgrade" [src]="mapSrc(mapQuery())"></iframe>
              </div>
              <p><a [href]="mapsDirectionsUrl(mapQuery())" target="_blank" rel="noopener">Ouvrir l'itinéraire Google Maps ↗</a></p>

              <div class="share card">
                <strong>Partager ce bien</strong>
                <div class="row">
                  <a class="btn btn-wa btn-sm" [href]="whatsappShareLink(shareText())" target="_blank" rel="noopener">WhatsApp</a>
                  <a class="btn btn-light btn-sm" [href]="facebookShareLink(pageUrl())" target="_blank" rel="noopener">Facebook</a>
                  <button type="button" class="btn btn-light btn-sm" (click)="copyLink()">{{ copied() ? 'Lien copié ✓' : 'Copier le lien' }}</button>
                </div>
              </div>
            </div>

            <aside>
              <div class="card contact-box">
                <h3>Contacter l'agence pour ce bien</h3>
                <p class="muted small">Réf. {{ b.reference }} — réponse rapide aux heures d'ouverture.</p>
                <div class="cta-col">
                  @if (agence()?.whatsapp) {
                    <a class="btn btn-wa" [href]="whatsappLink(agence()!.whatsapp, waMessage())" target="_blank" rel="noopener">💬 Contacter sur WhatsApp</a>
                  }
                  @if (agence()?.telephone) {
                    <a class="btn btn-primary" [href]="telLink(agence()!.telephone)">📞 Appeler l'agence</a>
                  }
                </div>
                <hr />
                @if (sent()) {
                  <div class="alert alert-success">Merci ! Votre demande a été envoyée à l'agence. Nous vous rappellerons au <strong>{{ form.value.telephone }}</strong>.</div>
                } @else {
                  @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
                  <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
                    <div class="field"><label for="nom">Votre nom *</label><input id="nom" formControlName="nom" autocomplete="name" placeholder="Ex. : Yasmine Trabelsi" />
                      @if (submitted() && form.controls.nom.invalid) { <span class="error">Votre nom est obligatoire.</span> }</div>
                    <div class="field"><label for="tel">Votre téléphone *</label><input id="tel" formControlName="telephone" inputmode="tel" autocomplete="tel" placeholder="Ex. : 98 123 456" />
                      @if (submitted() && form.controls.telephone.invalid) { <span class="error">Un numéro valide est obligatoire pour vous rappeler.</span> }</div>
                    <div class="field"><label for="msg">Message</label><textarea id="msg" rows="3" formControlName="message" placeholder="Je souhaite visiter ce bien…"></textarea></div>
                    <button type="submit" class="btn btn-gold" style="width:100%" [disabled]="sending()">{{ sending() ? 'Envoi…' : 'Être rappelé par l’agence' }}</button>
                  </form>
                }
              </div>
              @if (agence(); as a) {
                <div class="card agence-box">
                  <strong>{{ a.nomAgence }}</strong>
                  <p class="muted small pre">{{ a.horaires }}</p>
                  <a routerLink="/contact">Présentation &amp; contact →</a>
                </div>
              }
            </aside>
          </div>

          @if (similaires().length) {
            <h2 class="sim-title">Biens similaires</h2>
            <div class="grid cards">
              @for (s of similaires(); track s.id) { <app-bien-card [bien]="s" /> }
            </div>
          }
        </div>
      </section>

      <!-- Visionneuse plein ecran -->
      @if (lightbox() !== null && bien()) {
        <div class="lightbox" (click)="closeLightbox()">
          <button type="button" class="lb-close" aria-label="Fermer">✕</button>
          <button type="button" class="lb-nav prev" (click)="$event.stopPropagation(); navPhoto(-1)" aria-label="Photo précédente">‹</button>
          <img [src]="assetUrl(currentPhoto()!.imageUrl)" [alt]="bien()!.titre" (click)="$event.stopPropagation()" />
          <button type="button" class="lb-nav next" (click)="$event.stopPropagation(); navPhoto(1)" aria-label="Photo suivante">›</button>
          <span class="lb-count">{{ (lightbox() ?? 0) + 1 }} / {{ bien()!.photos.length }}</span>
        </div>
      }
    } @else if (error()) {
      <section class="section"><div class="container">
        <div class="alert alert-error">{{ error() }}</div>
        <a routerLink="/biens" class="btn btn-primary">Voir nos biens</a>
      </div></section>
    } @else {
      <section class="section"><div class="container"><p class="muted">Chargement du bien…</p></div></section>
    }
  `,
  styles: [`
    .top { padding-top: 30px; }
    .headrow { display: flex; justify-content: space-between; gap: 18px; flex-wrap: wrap; align-items: flex-start; margin: 8px 0 20px; }
    .headrow h1 { margin: 0 0 4px; font-size: clamp(1.6rem, 3.5vw, 2.3rem); }
    .loc { color: var(--muted); margin: 0; font-weight: 600; }
    .sep { margin: 0 7px; }
    .prixbox { display: flex; flex-direction: column; gap: 6px; align-items: flex-end; }
    .prix { font-size: 1.7rem; font-weight: 800; color: var(--navy); }
    .gallery { display: grid; grid-template-columns: 1.9fr 1fr; gap: 12px; height: 440px; margin-bottom: 30px; }
    .main-photo { position: relative; border: none; padding: 0; border-radius: var(--radius); overflow: hidden; cursor: zoom-in; background: #e3e9f0; min-width: 0; }
    .main-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .zoom-hint { position: absolute; bottom: 12px; left: 12px; background: rgba(18,41,66,.82); color: #fff; padding: 6px 14px; border-radius: 999px; font-size: .85rem; font-weight: 700; }
    .thumbs { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .thumb { border: none; padding: 0; border-radius: 14px; overflow: hidden; cursor: pointer; background: #e3e9f0; flex: 1; min-height: 0; }
    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .cols { grid-template-columns: 1.5fr .9fr; align-items: start; }
    .specgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; list-style: none; padding: 0; margin: 0 0 8px; }
    .specgrid li { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; }
    .specgrid strong { font-size: 1.15rem; color: var(--navy); }
    .specgrid span { color: var(--muted); font-size: .85rem; }
    .pre { white-space: pre-line; }
    .muted-dark { color: #3d5569; }
    .equip { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
    .equip li::before { content: '✓ '; color: var(--gold-dark); font-weight: 800; }
    .map { padding: 0; overflow: hidden; }
    .map iframe { width: 100%; height: 300px; border: 0; display: block; }
    .share { padding: 18px 20px; margin-top: 18px; display: flex; flex-direction: column; gap: 12px; }
    .row { display: flex; gap: 10px; flex-wrap: wrap; }
    .contact-box { padding: 24px; position: sticky; top: 96px; }
    .contact-box h3 { margin-top: 0; }
    .cta-col { display: flex; flex-direction: column; gap: 10px; margin: 14px 0; }
    .contact-box hr { border: none; border-top: 1px solid var(--line); margin: 18px 0; }
    .agence-box { padding: 20px 22px; margin-top: 16px; }
    .small { font-size: .9rem; }
    .cards { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
    .sim-title { margin: 44px 0 18px; }
    .lightbox { position: fixed; inset: 0; z-index: 100; background: rgba(10,18,28,.94); display: grid; place-items: center; cursor: zoom-out; }
    .lightbox img { max-width: 92vw; max-height: 86vh; border-radius: 12px; object-fit: contain; }
    .lb-close { position: absolute; top: 18px; right: 22px; background: none; border: none; color: #fff; font-size: 2rem; cursor: pointer; }
    .lb-nav { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,.14); color: #fff; border: none; width: 54px; height: 54px; border-radius: 50%; font-size: 2rem; cursor: pointer; }
    .lb-nav.prev { left: 16px; } .lb-nav.next { right: 16px; }
    .lb-count { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); color: #fff; font-weight: 800; background: rgba(255,255,255,.14); padding: 4px 14px; border-radius: 999px; }
    @media (max-width: 900px) {
      .gallery { grid-template-columns: 1fr; height: auto; }
      .main-photo img { height: 280px; }
      .thumbs { display: grid; grid-template-columns: 1fr 1fr; }
      .thumb img { height: 140px; }
      .cols { grid-template-columns: 1fr; }
      .contact-box { position: static; }
      .prixbox { align-items: flex-start; }
    }
  `],
})
export class BienDetailPage implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private seo = inject(SeoService);
  private fb = inject(FormBuilder);
  private sanitizer = inject(DomSanitizer);
  /** URL Google Maps autorisee pour l'iframe (sinon NG0904 casse les bindings de la page). */
  mapSrc(query?: string) { return this.sanitizer.bypassSecurityTrustResourceUrl(mapsEmbedUrl(query)); }
  agence = this.api.agence;
  bien = signal<Bien | null>(null);
  similaires = signal<Bien[]>([]);
  error = signal('');
  selected = signal(0);
  lightbox = signal<number | null>(null);
  sent = signal(false);
  sending = signal(false);
  submitted = signal(false);
  copied = signal(false);
  labels = STATUT_BIEN_LABELS;
  typeLabels = TYPE_BIEN_LABELS;
  assetUrl = assetUrl;
  formatPrix = formatPrix;
  telLink = telLink;
  whatsappLink = whatsappLink;
  mapsEmbedUrl = mapsEmbedUrl;
  mapsDirectionsUrl = mapsDirectionsUrl;
  whatsappShareLink = whatsappShareLink;
  facebookShareLink = facebookShareLink;

  form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(160)]],
    telephone: ['', [Validators.required, Validators.pattern(/^[+0-9][0-9\s().-]{6,19}$/)]],
    message: [''],
  });

  ngOnInit(): void {
    const ref = this.route.snapshot.paramMap.get('reference') || '';
    this.api.loadAgence().subscribe({ error: () => {} });
    this.api.bien(ref).subscribe({
      next: (b) => {
        this.bien.set(b);
        const desc = `${b.titre} — ${formatPrix(b)} · ${b.quartier || ''} ${b.ville} · Réf. ${b.reference}`;
        this.seo.set(b.titre, desc, b.photoPrincipaleUrl || undefined);
        this.api.similaires(ref).subscribe({ next: (l) => this.similaires.set(l), error: () => {} });
      },
      error: () => this.error.set('Ce bien est introuvable ou n\'est plus publié.'),
    });
  }
  mainPhoto() { const b = this.bien(); return b ? (b.photos[this.selected()] || b.photos[0]) : null; }
  currentPhoto() { const b = this.bien(); const i = this.lightbox(); return b && i !== null ? b.photos[i] : null; }
  selectPhoto(i: number): void { this.selected.set(i); }
  onImgError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.onerror = null;
    img.src = 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1400&q=80';
  }
  openLightbox(i: number): void { this.lightbox.set(i); }
  closeLightbox(): void { this.lightbox.set(null); }
  navPhoto(dir: number): void {
    const b = this.bien(); const cur = this.lightbox();
    if (!b || cur === null) return;
    this.lightbox.set((cur + dir + b.photos.length) % b.photos.length);
    this.selected.set(this.lightbox()!);
  }
  equipements(): string[] {
    const t = this.bien()?.equipements || '';
    return t.split('\n').map((s) => s.replace(/^[-•]\s*/, '').trim()).filter(Boolean);
  }
  mapQuery(): string { const b = this.bien(); return b ? bienMapQuery(b) : 'Tunisie'; }
  waMessage(): string {
    const b = this.bien();
    return b ? `Bonjour, je suis intéressé par le bien ${b.reference} (« ${b.titre} », ${formatPrix(b)}). Pouvez-vous me donner plus d'informations ?` : 'Bonjour';
  }
  shareText(): string {
    const b = this.bien();
    return b ? `${b.titre} — ${formatPrix(b)} (Réf. ${b.reference}) ${location.href}` : location.href;
  }
  pageUrl(): string { return location.href; }
  copyLink(): void {
    navigator.clipboard?.writeText(location.href).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    }).catch(() => {});
  }
  submit(): void {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid || !this.bien()) return;
    this.sending.set(true);
    const v = this.form.getRawValue();
    this.api.createDemande({ nom: v.nom, telephone: v.telephone, message: v.message || undefined, bienReference: this.bien()!.reference }).subscribe({
      next: () => { this.sending.set(false); this.sent.set(true); },
      error: (e) => { this.sending.set(false); this.error.set(errorMessage(e, 'L\'envoi a échoué. Réessayez ou contactez l\'agence par téléphone/WhatsApp.')); },
    });
  }
}
