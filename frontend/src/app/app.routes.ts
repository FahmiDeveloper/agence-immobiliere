import { Routes } from '@angular/router';
import { PublicLayout } from './public/public-layout';
import { Home } from './public/home';
import { BiensPage } from './public/biens';
import { BienDetailPage } from './public/bien-detail';
import { ContactPage } from './public/contact';
import { LoginPage } from './admin/login';
import { AdminLayout } from './admin/admin-layout';
import { DashboardPage } from './admin/dashboard';
import { BiensAdminPage } from './admin/biens-admin';
import { BienFormPage } from './admin/bien-form';
import { DemandesAdminPage } from './admin/demandes-admin';
import { AgenceSettingsPage } from './admin/agence-settings';
import { ComptesPage } from './admin/comptes';
import { authGuard, gerantGuard } from './core/guards';

export const routes: Routes = [
  // ---- Site public ----
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', component: Home, title: 'Agence Immobilière à Tunis' },
      { path: 'biens', component: BiensPage },
      { path: 'biens/:reference', component: BienDetailPage },
      { path: 'contact', component: ContactPage },
    ],
  },
  // ---- Administration (gerant + employe) ----
  { path: 'admin/login', component: LoginPage },
  { path: 'login', redirectTo: 'admin/login' },
  {
    path: 'admin',
    component: AdminLayout,
    canActivateChild: [authGuard],
    children: [
      { path: '', component: DashboardPage },
      { path: 'biens', component: BiensAdminPage },
      { path: 'biens/nouveau', component: BienFormPage },
      { path: 'biens/:id/modifier', component: BienFormPage },
      { path: 'demandes', component: DemandesAdminPage },
      { path: 'agence', component: AgenceSettingsPage, canActivate: [gerantGuard] },
      { path: 'comptes', component: ComptesPage, canActivate: [gerantGuard] },
    ],
  },
  { path: '**', redirectTo: '' },
];
