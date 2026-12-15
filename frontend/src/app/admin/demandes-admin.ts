import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../core/admin.service';
import { Demande, STATUT_DEMANDE_LABELS, StatutDemande } from '../core/models';
import { errorMessage } from '../core/interceptors';
import { formatDateTime, telLink, whatsappLink } from '../core/utils';

@Component({
  selector: 'app-demandes-admin',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h1>Demandes clients</h1>
    <p class="muted">Demandes reçues via les formulaires du site (fiches biens et page contact). Changez le statut et ajoutez une note privée (ex. « rappelé le 12/11 »).</p>
    <div class="filters">
      @for (f of filters; track f.value) {
        <button type="button" class="chip" [class.on]="filter() === f.value" (click)="setFilter(f.value)">
          {{ f.label }} @if (f.value === 'NOUVELLE' && countNew() > 0) { <span class="count">{{ countNew() }}</span> }
        </button>
      }
    </div>
    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    @if (success()) { <div class="alert alert-success">{{ success() }}</div> }
    @if (loading()) { <p class="muted">Chargement…</p> }

    <div class="grid list">
      @for (r of demandes(); track r.id) {
        <article class="card item">
          <header>
            <div>
              <strong>{{ r.nom }}</strong>
              <span class="badge" [class.st-new]="r.statut==='NOUVELLE'" [class.st-progress]="r.statut==='EN_COURS'" [class.st-done]="r.statut==='TRAITEE'">{{ label(r.statut) }}</span>
              <div class="muted small">Reçue le {{ formatDateTime(r.createdAt) }}</div>
            </div>
            <div class="telbox">
              <a [href]="telLink(r.telephone)" class="btn btn-primary btn-sm">📞 {{ r.telephone }}</a>
              <a [href]="whatsappLink(r.telephone, 'Bonjour ' + r.nom + ', suite à votre demande sur notre site…')" target="_blank" rel="noopener" class="btn btn-wa btn-sm">WhatsApp</a>
            </div>
          </header>
          @if (r.bienTitre) {
            <p class="bien">🏠 <strong>{{ r.bienTitre }}</strong> <span class="tag">Réf. {{ r.bienReference }}</span>
              @if (r.bienReference) { <a [routerLink]="['/biens', r.bienReference]" target="_blank">voir la fiche ↗</a> }</p>
          } @else {
            <p class="bien muted">Demande générale (page contact)</p>
          }
          @if (r.message) { <p class="msg">« {{ r.message }} »</p> }
          <div class="actions">
            <label>Statut
              <select [(ngModel)]="drafts[r.id].statut">
                @for (s of statuts; track s) { <option [value]="s">{{ label(s) }}</option> }
              </select>
            </label>
            <label class="grow">Note privée
              <input type="text" placeholder="Ex. : rappelé le 12/11, visite jeudi 10h" [(ngModel)]="drafts[r.id].note" />
            </label>
            <button type="button" class="btn btn-primary btn-sm" (click)="save(r)" [disabled]="saving() === r.id">{{ saving() === r.id ? '…' : 'Enregistrer' }}</button>
            <button type="button" class="btn btn-danger btn-sm" (click)="remove(r)">Supprimer</button>
          </div>
        </article>
      }
    </div>
    @if (!loading() && !demandes().length) {
      <div class="card empty"><p>Aucune demande dans cette catégorie.</p></div>
    }
  `,
  styles: [`
    h1 { margin-top: 0; }
    .filters { display: flex; gap: 8px; flex-wrap: wrap; margin: 18px 0; }
    .chip { border: 1.5px solid var(--line); background: #fff; padding: 8px 16px; border-radius: 999px; font-weight: 700; cursor: pointer; font-family: inherit; display: inline-flex; gap: 6px; align-items: center; }
    .chip.on { background: var(--navy); color: #fff; border-color: var(--navy); }
    .count { background: var(--gold); color: #231a02; border-radius: 999px; min-width: 22px; height: 22px; display: inline-grid; place-items: center; font-size: .78rem; padding: 0 5px; }
    .list { display: flex; flex-direction: column; gap: 16px; margin-top: 18px; }
    .item { padding: 20px 22px; }
    .item header { display: flex; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    .item header strong { font-size: 1.1rem; margin-right: 10px; }
    .small { font-size: .88rem; }
    .telbox { display: flex; gap: 8px; flex-wrap: wrap; }
    .bien { margin: 12px 0 4px; }
    .msg { background: #eaf0f7; border-radius: 12px; padding: 12px 14px; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: end; margin-top: 14px; border-top: 1px solid var(--line); padding-top: 14px; }
    .actions label { display: flex; flex-direction: column; gap: 4px; font-size: .85rem; font-weight: 700; }
    .actions select, .actions input { padding: 9px 11px; border: 1.5px solid var(--line); border-radius: 10px; font: inherit; }
    .grow { flex: 1; min-width: 200px; }
    .empty { padding: 30px; text-align: center; margin-top: 18px; }
  `],
})
export class DemandesAdminPage implements OnInit {
  private admin = inject(AdminService);
  private route = inject(ActivatedRoute);
  demandes = signal<Demande[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  saving = signal<number | null>(null);
  filter = signal<StatutDemande | 'ALL'>('ALL');
  allCountNew = signal(0);
  drafts: Record<number, { statut: StatutDemande; note: string }> = {};
  statuts: StatutDemande[] = ['NOUVELLE', 'EN_COURS', 'TRAITEE'];
  filters: { value: StatutDemande | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'Toutes' },
    { value: 'NOUVELLE', label: 'Nouvelles' },
    { value: 'EN_COURS', label: 'En cours' },
    { value: 'TRAITEE', label: 'Traitées' },
  ];
  formatDateTime = formatDateTime;
  telLink = telLink;
  whatsappLink = whatsappLink;
  label = (s: StatutDemande) => STATUT_DEMANDE_LABELS[s];
  countNew = () => this.filter() === 'NOUVELLE' ? this.demandes().length : this.allCountNew();

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap.get('statut') as StatutDemande | null;
    if (q && this.statuts.includes(q)) this.filter.set(q);
    this.load();
  }
  setFilter(f: StatutDemande | 'ALL'): void { this.filter.set(f); this.load(); }
  load(): void {
    this.loading.set(true);
    const statut = this.filter() === 'ALL' ? undefined : (this.filter() as StatutDemande);
    this.admin.demandes(statut).subscribe({
      next: (list) => {
        this.demandes.set(list);
        this.drafts = {};
        list.forEach((r) => (this.drafts[r.id] = { statut: r.statut, note: r.noteInterne || '' }));
        this.loading.set(false);
        if (!statut) this.allCountNew.set(list.filter((r) => r.statut === 'NOUVELLE').length);
      },
      error: (e) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }
  save(r: Demande): void {
    const d = this.drafts[r.id];
    this.saving.set(r.id);
    this.success.set(''); this.error.set('');
    this.admin.updateDemande(r.id, d.statut, d.note).subscribe({
      next: () => { this.saving.set(null); this.success.set('Demande mise à jour.'); this.load(); },
      error: (e) => { this.saving.set(null); this.error.set(errorMessage(e)); },
    });
  }
  remove(r: Demande): void {
    if (!confirm(`Supprimer la demande de ${r.nom} ?`)) return;
    this.admin.deleteDemande(r.id).subscribe({ next: () => this.load(), error: (e) => this.error.set(errorMessage(e)) });
  }
}
