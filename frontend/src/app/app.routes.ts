import { Routes } from '@angular/router';
import { AdminLayout } from './admin/admin-layout/admin-layout';
import { DashboardPage } from './admin/dashboard/dashboard';
import { Login } from './admin/login/login';
import { AdminPropertyList } from './admin/properties/property-admin-list';
import { PropertyForm } from './admin/properties/property-form';
import { AdminRequestList } from './admin/requests/request-list';
import { AdminSettings } from './admin/settings/settings';
import { AdminUsers } from './admin/users/users';
import { authGuard, guestGuard, managerGuard } from './core/auth.guard';
import { About } from './public/about/about';
import { Contact } from './public/contact/contact';
import { Home } from './public/home/home';
import { PropertyDetailPage } from './public/property-detail/property-detail';
import { PropertyList } from './public/property-list/property-list';
import { PublicLayout } from './public/public-layout';
import { t } from './core/language.service';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', component: Home, title: t('Agence Immo — Agence immobilière à Médenine') },
      { path: 'biens', component: PropertyList, title: 'Nos biens — Agence Immo' },
      { path: 'biens/:id', component: PropertyDetailPage, title: t('Détail du bien — Agence Immo') },
      { path: 'a-propos', component: About, title: 'À propos — Agence Immo' },
      { path: 'contact', component: Contact, title: 'Contact — Agence Immo' },
    ],
  },
  {
    path: 'admin/login',
    component: Login,
    canActivate: [guestGuard],
    title: t('Connexion — Espace agence Agence Immo'),
  },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tableau-de-bord' },
      { path: 'tableau-de-bord', component: DashboardPage, title: 'Tableau de bord — Agence Immo' },
      { path: 'biens', component: AdminPropertyList, title: 'Biens — Agence Immo' },
      { path: 'biens/nouveau', component: PropertyForm, title: 'Nouveau bien — Agence Immo' },
      { path: 'biens/:id/modifier', component: PropertyForm, title: 'Modifier un bien — Agence Immo' },
      { path: 'demandes', component: AdminRequestList, title: 'Demandes clients — Agence Immo' },
      {
        path: 'comptes',
        component: AdminUsers,
        canActivate: [managerGuard],
        title: 'Comptes — Agence Immo',
      },
      {
        path: 'parametres',
        component: AdminSettings,
        canActivate: [managerGuard],
        title: t("Paramètres — Agence Immo"),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
