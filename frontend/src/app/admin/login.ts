import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/interceptors';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="wrap">
      <form class="card box" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <p class="kicker">Espace privé</p>
        <h1>Connexion administration</h1>
        <p class="muted">Gérant et employé : connectez-vous avec l'email et le mot de passe de l'agence.</p>
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        <div class="field">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" autocomplete="username" placeholder="gerant@agence-immo.tn" />
        </div>
        <div class="field">
          <label for="pwd">Mot de passe</label>
          <input id="pwd" type="password" formControlName="password" autocomplete="current-password" />
          @if (submitted() && form.invalid) { <span class="error">Email et mot de passe obligatoires.</span> }
        </div>
        <button class="btn btn-primary" type="submit" [disabled]="loading()" style="width:100%">
          {{ loading() ? 'Connexion…' : 'Se connecter' }}
        </button>
        <p class="hint" style="margin-top:14px">Compte gérant initial (à changer après la première connexion via « Comptes ») :<br />
          <code>gerant@agence-immo.tn</code> / <code>gerant123</code></p>
        <p><a routerLink="/">← Retour au site public</a></p>
        <div class="roles">
          <div class="role">
            <strong>🏢 Espace du gérant</strong>
            <span>Accès complet : biens (y compris suppression), demandes, paramètres de l'agence et comptes.</span>
          </div>
          <div class="role">
            <strong>🗂️ Espace de l'employé</strong>
            <span>Gère les biens et les demandes clients, sans pouvoir supprimer un bien ni modifier les paramètres. Compte créé par le gérant dans « Comptes ».</span>
          </div>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .wrap { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: linear-gradient(140deg, #e9eff6, #f6f8fa); }
    .box { padding: 34px; width: 100%; max-width: 440px; }
    h1 { font-size: 1.7rem; margin: 4px 0 10px; }
    code { background: #eaf0f7; padding: 2px 6px; border-radius: 6px; }
    .roles { display: grid; gap: 10px; margin-top: 18px; border-top: 1px solid var(--line); padding-top: 18px; }
    .role { background: #eaf0f7; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 3px; font-size: .92rem; }
    .role span { color: var(--muted); }
  `],
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  loading = signal(false);
  submitted = signal(false);
  error = signal('');
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });
  submit(): void {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid) return;
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email.trim().toLowerCase(), password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigateByUrl(res.user.role === 'EMPLOYE' ? '/admin/biens' : '/admin');
      },
      error: (e) => { this.loading.set(false); this.error.set(errorMessage(e, 'Email ou mot de passe incorrect.')); },
    });
  }
}
