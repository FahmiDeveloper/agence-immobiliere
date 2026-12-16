import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { extractError } from '../../core/utils';
import { Icon } from '../../shared/icon';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, Icon, TranslatePipe],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly showPassword = signal(false);

  credentials = {
    email: '',
    password: '',
  };

  submit(): void {
    if (!this.credentials.email.trim() || !this.credentials.password) {
      this.errorMessage.set('Merci de saisir votre adresse e-mail et votre mot de passe.');
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set('');
    this.auth.login(this.credentials.email.trim(), this.credentials.password).subscribe({
      next: () => {
        this.submitting.set(false);
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        void this.router.navigateByUrl(
          redirect && redirect.startsWith('/admin') ? redirect : '/admin/tableau-de-bord'
        );
      },
      error: (error) => {
        this.submitting.set(false);
        this.errorMessage.set(
          error?.status === 401 || error?.status === 403
            ? 'Adresse e-mail ou mot de passe incorrect.'
            : extractError(error, 'Connexion impossible pour le moment.')
        );
      },
    });
  }
}
