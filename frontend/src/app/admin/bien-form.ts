import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../core/admin.service';
import { AuthService } from '../core/auth.service';
import { Bien, PhotoBien, STATUT_BIEN_LABELS, TYPE_BIEN_LABELS, TypeBien } from '../core/models';
import { errorMessage } from '../core/interceptors';
import { assetUrl } from '../core/utils';

const emptyBien = (): Bien => ({
  id: 0, reference: '', titre: '', typeOffre: 'VENTE', typeBien: 'APPARTEMENT', prix: 0,
  ville: '', quartier: '', surface: null as any, nbPieces: null as any, chambres: null as any,
  sallesDeBain: null as any, etage: '', equipements: '', description: '', statut: 'DISPONIBLE',
  visible: true, aLaUne: false, vues: 0, photoPrincipaleUrl: '', photos: [], createdAt: '',
});

@Component({
  selector: 'app-bien-form',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <p><a routerLink="/admin/biens">← Tous les biens</a></p>
    <h1>{{ form()?.id ? 'Modifier le bien' : 'Nouveau bien' }}</h1>
    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    @if (success()) { <div class="alert alert-success">{{ success() }}</div> }
    @if (loading()) { <p class="muted">Chargement…</p> }

    @if (form()) {
      <form (ngSubmit)="save()" #f="ngForm" class="card box">
        <div class="grid cols2">
          <div class="field"><label>Titre *</label><input name="titre" required [(ngModel)]="form()!.titre" placeholder="Ex. : Appartement S+2 avec terrasse" /></div>
          <div class="field"><label>Référence (vide = auto)</label><input name="ref" [(ngModel)]="form()!.reference" placeholder="REF-0007" /></div>
          <div class="field"><label>Type d'offre *</label>
            <select name="offre" [(ngModel)]="form()!.typeOffre"><option value="VENTE">Vente</option><option value="LOCATION">Location</option></select></div>
          <div class="field"><label>Type de bien *</label>
            <select name="type" [(ngModel)]="form()!.typeBien">
              @for (t of typeOptions; track t.value) { <option [value]="t.value">{{ t.label }}</option> }
            </select></div>
          <div class="field"><label>Prix (DT){{ form()!.typeOffre === 'LOCATION' ? ' / mois' : '' }} *</label><input type="number" min="1" name="prix" required [(ngModel)]="form()!.prix" /></div>
          <div class="field"><label>Statut</label>
            <select name="statut" [(ngModel)]="form()!.statut">
              @for (s of statuts; track s) { <option [value]="s">{{ statutLabels[s] }}</option> }
            </select></div>
          <div class="field"><label>Ville</label><input name="ville" [(ngModel)]="form()!.ville" placeholder="Tunis" /></div>
          <div class="field"><label>Quartier</label><input name="quartier" [(ngModel)]="form()!.quartier" placeholder="La Marsa" /></div>
          <div class="field"><label>Surface (m²)</label><input type="number" name="surface" [(ngModel)]="form()!.surface" /></div>
          <div class="field"><label>Nombre de pièces</label><input type="number" min="0" name="pieces" [(ngModel)]="form()!.nbPieces" /></div>
          <div class="field"><label>Chambres</label><input type="number" min="0" name="chambres" [(ngModel)]="form()!.chambres" /></div>
          <div class="field"><label>Salles de bain</label><input type="number" min="0" name="sdb" [(ngModel)]="form()!.sallesDeBain" /></div>
          <div class="field"><label>Étage</label><input name="etage" [(ngModel)]="form()!.etage" placeholder="3e étage, RDC…" /></div>
        </div>
        <div class="checkrow">
          <label class="check"><input type="checkbox" name="vis" [(ngModel)]="form()!.visible" /> Publié (visible sur le site) — décoché = brouillon/masqué</label>
          <label class="check"><input type="checkbox" name="une" [(ngModel)]="form()!.aLaUne" /> Mettre en avant sur l'accueil</label>
        </div>
        <div class="field"><label>Description</label><textarea name="desc" rows="4" [(ngModel)]="form()!.description"></textarea></div>
        <div class="field"><label>Équipements (un par ligne)</label><textarea name="equip" rows="4" [(ngModel)]="form()!.equipements" placeholder="Climatisation&#10;Ascenseur&#10;Balcon…"></textarea></div>
        <div class="btnrow">
          <button type="submit" class="btn btn-primary" [disabled]="f.invalid || saving()">{{ saving() ? 'Enregistrement…' : 'Enregistrer le bien' }}</button>
          @if (!form()!.id) { <span class="hint">Après l'enregistrement, vous pourrez ajouter les photos ci-dessous.</span> }
        </div>
      </form>

      <!-- Photos -->
      <section class="card box" [class.disabled-box]="!form()!.id">
        <h2>Photos du bien ({{ photos().length }} / 15)</h2>
        @if (!form()!.id) {
          <p class="muted">Enregistrez d'abord le bien, puis revenez ici pour ajouter ses photos (jusqu'à 15).</p>
        } @else {
          <p class="muted">Glissez-déposez les photos pour changer l'ordre · ★ = photo principale (affichée dans les listes) · Cliquez ✕ pour supprimer.</p>
          <div class="uploadrow">
            <input type="file" accept="image/*" multiple (change)="onFiles($event)" [disabled]="uploading()" />
            @if (uploading()) { <span class="hint">Téléversement…</span> }
            <input [(ngModel)]="photoUrl" placeholder="…ou collez une URL d'image" style="flex:1;min-width:200px" />
            <button type="button" class="btn btn-light btn-sm" (click)="addByUrl()" [disabled]="!photoUrl.trim()">Ajouter par URL</button>
          </div>
          @if (photos().length >= 15) { <div class="alert alert-info">Maximum de 15 photos atteint pour ce bien.</div> }
          <div class="grid thumbs">
            @for (p of photos(); track p.id; let i = $index) {
              <figure class="thumb" draggable="true"
                      (dragstart)="dragStart(i)" (dragover)="onDragOver($event)" (drop)="onDrop(i)" (dragend)="dragEnd()">
                <img [src]="assetUrl(p.imageUrl)" [alt]="'Photo ' + (i + 1)" draggable="false" />
                <figcaption>
                  <span class="pos">#{{ i + 1 }}</span>
                  <button type="button" class="icon-btn" [class.star-on]="p.principale" (click)="setPrincipale(p)" title="Photo principale">★</button>
                  <button type="button" class="icon-btn danger" (click)="removePhoto(p)" title="Supprimer">✕</button>
                  @if (p.principale) { <span class="tag">Principale</span> }
                </figcaption>
              </figure>
            }
          </div>
          @if (!photos().length) { <p class="muted">Aucune photo pour le moment. Ajoutez-en au moins une : elle apparaîtra en couverture du bien.</p> }
        }
      </section>

      @if (form()!.id && auth.isGerant()) {
        <div class="danger-zone card">
          <strong>Zone dangereuse</strong>
          <p class="muted">Supprimer ce bien le retire définitivement du site (les demandes déjà reçues sont conservées avec leur référence).</p>
          <button type="button" class="btn btn-danger" (click)="removeBien(form()!)">Supprimer ce bien</button>
        </div>
      }
    }
  `,
  styles: [`
    h1 { margin-top: 4px; }
    .box { padding: 24px; margin-top: 18px; }
    .box h2 { margin-top: 0; font-size: 1.3rem; }
    .cols2 { grid-template-columns: 1fr 1fr; }
    .checkrow { display: flex; gap: 26px; flex-wrap: wrap; margin: 4px 0 16px; }
    .check { display: flex; gap: 8px; align-items: center; font-weight: 700; }
    .check input { width: auto; }
    .btnrow { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .disabled-box { opacity: .75; }
    .uploadrow { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 16px; }
    .uploadrow input[type="text"], .uploadrow input:not([type="file"]) { padding: 10px 12px; border: 1.5px solid var(--line); border-radius: 10px; font: inherit; }
    .thumbs { grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); }
    .thumb { margin: 0; border: 2px solid var(--line); border-radius: 14px; overflow: hidden; background: #fff; cursor: grab; }
    .thumb.drag-over { border-color: var(--gold); opacity: .7; }
    .thumb img { width: 100%; height: 120px; object-fit: cover; display: block; pointer-events: none; }
    .thumb figcaption { display: flex; gap: 8px; align-items: center; padding: 8px 10px; font-size: .85rem; }
    .pos { color: var(--muted); font-weight: 800; }
    .icon-btn { border: 1.5px solid var(--line); background: #fff; border-radius: 8px; width: 32px; height: 32px; cursor: pointer; font-size: 1rem; }
    .icon-btn.star-on { color: var(--gold-dark); border-color: var(--gold); background: #fdf6e0; }
    .icon-btn.danger { color: var(--danger); }
    .danger-zone { padding: 20px 24px; margin-top: 18px; border-color: #f3c6c1; box-shadow: none; }
    @media (max-width: 800px) { .cols2 { grid-template-columns: 1fr; } }
  `],
})
export class BienFormPage implements OnInit {
  private admin = inject(AdminService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  auth = inject(AuthService);
  form = signal<Bien | null>(null);
  loading = signal(true);
  saving = signal(false);
  uploading = signal(false);
  error = signal('');
  success = signal('');
  photoUrl = '';
  dragIndex: number | null = null;
  overIndex: number | null = null;
  statuts = Object.keys(STATUT_BIEN_LABELS) as (keyof typeof STATUT_BIEN_LABELS)[];
  statutLabels = STATUT_BIEN_LABELS;
  typeOptions = (Object.keys(TYPE_BIEN_LABELS) as TypeBien[]).map((v) => ({ value: v, label: TYPE_BIEN_LABELS[v] }));
  assetUrl = assetUrl;

  photos = signal<PhotoBien[]>([]);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.form.set(emptyBien());
      this.loading.set(false);
      return;
    }
    this.admin.getBien(Number(id)).subscribe({
      next: (b) => { this.form.set({ ...b }); this.photos.set([...b.photos]); this.loading.set(false); },
      error: (e) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }

  save(): void {
    const f = this.form(); if (!f) return;
    this.saving.set(true); this.error.set(''); this.success.set('');
    const payload = { ...f, photos: [] } as Bien;
    const req = f.id ? this.admin.updateBien(payload) : this.admin.createBien(payload);
    req.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.form.set(saved);
        this.photos.set([...saved.photos]);
        this.success.set('Bien enregistré.');
        if (!f.id) this.router.navigate(['/admin/biens', saved.id, 'modifier']);
      },
      error: (e) => { this.saving.set(false); this.error.set(errorMessage(e)); },
    });
  }

  // ---------- Photos ----------
  onFiles(ev: Event): void {
    const files = Array.from((ev.target as HTMLInputElement).files || []);
    const bienId = this.form()?.id;
    if (!files.length || !bienId) return;
    this.uploading.set(true);
    this.error.set('');
    const remaining = 15 - this.photos().length;
    const toUpload = files.slice(0, Math.max(0, remaining));
    if (files.length > remaining) this.error.set(`Maximum 15 photos : seules les ${remaining} première(s) seront ajoutées.`);
    let chain = Promise.resolve<string[]>([]);
    // Televerse puis ajoute chaque photo, dans l'ordre choisi.
    const urls: string[] = [];
    let p: Promise<void> = Promise.resolve();
    toUpload.forEach((file) => {
      p = p.then(() => new Promise<void>((resolve) => {
        this.admin.uploadImage(file).subscribe({
          next: (url) => { urls.push(url); resolve(); },
          error: (e) => { this.error.set(errorMessage(e, 'Échec du téléversement d\'une photo.')); resolve(); },
        });
      }));
    });
    p.then(() => {
      let q: Promise<void> = Promise.resolve();
      urls.forEach((url) => {
        q = q.then(() => new Promise<void>((resolve) => {
          this.admin.addPhoto(bienId, url).subscribe({
            next: (b) => { this.photos.set([...b.photos]); resolve(); },
            error: (e) => { this.error.set(errorMessage(e)); resolve(); },
          });
        }));
      });
      return q;
    }).then(() => {
      this.uploading.set(false);
      (ev.target as HTMLInputElement).value = '';
    });
  }
  addByUrl(): void {
    const bienId = this.form()?.id;
    const url = this.photoUrl.trim();
    if (!bienId || !url) return;
    this.admin.addPhoto(bienId, url).subscribe({
      next: (b) => { this.photos.set([...b.photos]); this.photoUrl = ''; },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
  setPrincipale(p: PhotoBien): void {
    this.persistOrder(this.photos().map((x) => x.id), p.id);
  }
  removePhoto(p: PhotoBien): void {
    const bienId = this.form()?.id;
    if (!bienId || !confirm('Supprimer cette photo du bien ?')) return;
    this.admin.deletePhoto(bienId, p.id).subscribe({
      next: (b) => this.photos.set([...b.photos]),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
  dragStart(i: number): void { this.dragIndex = i; }
  onDragOver(ev: Event): void { ev.preventDefault(); }
  onDrop(target: number): void {
    const from = this.dragIndex;
    this.dragEnd();
    if (from === null || from === target) return;
    const arr = [...this.photos()];
    const [moved] = arr.splice(from, 1);
    arr.splice(target, 0, moved);
    this.photos.set(arr);
    const principale = arr.find((x) => x.principale)?.id ?? null;
    this.persistOrder(arr.map((x) => x.id), principale);
  }
  dragEnd(): void { this.dragIndex = null; this.overIndex = null; }
  persistOrder(orderedIds: number[], principaleId: number | null): void {
    const bienId = this.form()?.id;
    if (!bienId) return;
    this.admin.reorderPhotos(bienId, orderedIds, principaleId).subscribe({
      next: (b) => this.photos.set([...b.photos]),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  removeBien(b: Bien): void {
    if (!confirm(`Supprimer définitivement « ${b.titre} » ?`)) return;
    this.admin.deleteBien(b.id).subscribe({
      next: () => this.router.navigateByUrl('/admin/biens'),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
}
