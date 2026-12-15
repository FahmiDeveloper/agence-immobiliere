# Agence Immobilière — Site public + espace d'administration

Projet complet livré à partir du cahier des charges « Agence Immobilière » :

- **Frontend Angular** (responsive, français) : accueil avec recherche, liste des biens filtrable/triable, fiche bien (galerie plein écran, carte, WhatsApp avec référence, partage, formulaire, biens similaires), page À propos & contact avec carte.
- **Backend Spring Boot 3** (Java 21, API REST sécurisée JWT) : biens et photos (max 15, photo principale, glisser-déposer), demandes clients, tableau de bord, téléversement de photos.
- **Base de données PostgreSQL** avec migrations Flyway automatiques (+ `database/schema.sql` pour lecture manuelle).

Le nom de l'agence, la ville, les coordonnées, les textes et les biens/photos initiaux sont des **valeurs d'exemple modifiables sans code** depuis l'administration.

## Ouvrir dans Visual Studio Code

```powershell
code "C:\Users\abcde\Documents\Default Project\agence-immobiliere"
```

Les tâches VS Code (Terminal → Run Task) sont préconfigurées : `db: start (docker)`, `backend: run`, `frontend: install`, `frontend: start`, `frontend: build`, `backend: test`.

## Prérequis

| Outil | Version |
|---|---|
| JDK | 21 |
| Node.js + npm | 20+ |
| PostgreSQL | 14+ **ou** Docker (recommandé pour démarrer vite) |

Aucun Maven à installer : le backend utilise le wrapper (`backend\mvnw.cmd`).

## 1) Démarrer PostgreSQL

**Option A — Docker (recommandé) :**

```powershell
docker compose up -d
```

Cela démarre PostgreSQL sur le port `5432` avec :
- base : `agence_immo`
- utilisateur : `agence`
- mot de passe : `agence`

**Option B — PostgreSQL local installé :**

```sql
CREATE USER agence WITH PASSWORD 'agence';
CREATE DATABASE agence_immo OWNER agence;
```

## 2) Démarrer le backend (port 8080)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Au premier démarrage, Flyway crée les tables et le contenu initial (paramètres de l'agence, 6 biens d'exemple avec photos), puis le compte **gérant** est créé automatiquement.

Documentation API (Swagger) : http://localhost:8080/swagger-ui.html

## 3) Démarrer le frontend (port 4200)

```powershell
cd frontend
npm install        # une seule fois
npm start
```

- Site public : http://localhost:4200/
- Administration : http://localhost:4200/admin/login (raccourci : `/login`, bouton **🔒 Connexion** en haut à droite du site)

## Comptes d'administration

| Rôle | Email | Mot de passe |
|---|---|---|
| Gérant (initial, à changer) | `gerant@agence-immo.tn` | `gerant123` |
| Employé (créé par le gérant dans « Comptes ») | ex. `employe@agence-immo.tn` | choisi par le gérant |

- **Maximum 2 comptes** (gérant + un employé), conformément au cahier des charges (A10).
- L'**employé** gère les biens (création, modification, photos, statuts) et les demandes, mais **ne peut ni supprimer un bien, ni modifier les paramètres de l'agence, ni gérer les comptes** (blocage côté interface **et** côté serveur, `403`).
- Après connexion : le gérant arrive sur le **tableau de bord**, l'employé directement sur **Biens**.
- Changez le mot de passe du gérant après la première connexion, avant la mise en production.

## Correspondance avec le cahier des charges

**Site public**
- Accueil : nom/logo, photo d'en-tête, biens à la une, recherche rapide (achat/location + ville), bouton « Voir nos biens ».
- Liste des biens : cartes avec photo principale, prix (DT, `/mois` en location), localisation, surface (m²), nombre de pièces, badge de statut.
- Filtres **et tri** (V1) : offre (vente/location), type (appartement, maison, villa, terrain, local commercial), ville, fourchette de prix, pièces minimum, recherche libre ; tri par prix ou nouveauté (ou surface). L'URL reflète la recherche pour le partage.
- Fiche bien : galerie **plein écran** avec navigation, prix, surface/pièces/chambres/sdb/étage, équipements, description, carte + itinéraire, bouton WhatsApp avec **message contenant la référence**, bouton Appeler, partage WhatsApp/Facebook (aperçu photo + titre + prix via Open Graph), formulaire de demande intégré, **biens similaires** en bas de fiche (V7).
- À propos & contact : présentation, téléphone cliquable, WhatsApp, adresse, horaires, carte Google Maps, formulaire « être rappelé ».
- Bouton WhatsApp flottant sur toutes les pages.
- SEO de base par page et par bien (titre, description, Open Graph avec la photo du bien).

**Administration** (`/admin/login`, JWT, utilisable sur téléphone)
- Tableau de bord : biens par statut (disponibles, réservés, vendus/loués, brouillons), nouvelles demandes, biens les plus consultés (compteur de vues réel), dernières demandes.
- Biens : création/modification/suppression (gérant), **jusqu'à 15 photos** par bien avec téléversement multiple ou par URL, **choix de la photo principale** (★), **réordonnancement par glisser-déposer**, changement de statut en un clic (disponible/réservé/vendu/loué), masquage sans suppression (brouillon), mise en avant sur l'accueil.
  - Un bien **vendu/loué disparaît de la liste publique**, mais sa fiche reste accessible via les liens déjà partagés (A4).
- Demandes clients : liste filtrable (nouvelle/en cours/traitée), bien concerné avec sa référence, téléphone cliquable, bouton WhatsApp vers le client, note privée (ex. « rappelé le 12/11 »), suppression.
- Informations de l'agence (gérant) : téléphone, WhatsApp, adresse, horaires, texte « À propos », logo, réseaux, requête de la carte.

## Base de données

`backend/src/main/resources/db/migration/` (appliquées automatiquement) :

| Migration | Contenu |
|---|---|
| `V1__init.sql` | Tables : `app_user`, `agence_settings`, `bien`, `photo_bien`, `demande` |
| `V2__seed.sql` | Paramètres d'exemple, 6 biens (vente/location) avec photos Unsplash |

Les photos téléversées en administration sont stockées dans `backend/uploads/` et servies sur `/uploads/**`.

## Variables d'environnement (backend)

| Variable | Défaut | Usage |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/agence_immo` | URL PostgreSQL |
| `DB_USERNAME` / `DB_PASSWORD` | `agence` / `agence` | Identifiants BDD |
| `JWT_SECRET` | valeur de développement | **À changer en production** (longue chaîne aléatoire) |
| `JWT_EXPIRATION_HOURS` | `12` | Durée de session admin |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | Origines autorisées (domaine public en production) |
| `UPLOAD_DIR` | `uploads` | Dossier des photos téléversées |
| `MANAGER_EMAIL` / `MANAGER_PASSWORD` / `MANAGER_NAME` | `gerant@…` / `gerant123` / `Gerant` | Compte gérant créé au premier démarrage |

Frontend production : `frontend/src/environments/environment.production.ts` → `apiUrl` (URL publique du backend). Puis `npm run build` et héberger `frontend/dist/frontend/browser`.

## Structure du projet

```
agence-immobiliere/
├─ docker-compose.yml          PostgreSQL 16
├─ database/schema.sql         Schéma + données initiales (lecture)
├─ backend/                    Spring Boot 3.5 / Java 21
│  ├─ src/main/java/tn/agenceimmo/backend/
│  │  ├─ model/ repository/ dto/ security/ (JWT) controller/ config/
│  └─ src/main/resources/db/migration/   Flyway V1→V2
└─ frontend/                   Angular 22 (standalone)
   └─ src/app/
      ├─ public/    Accueil, liste biens + filtres, fiche bien, contact
      ├─ admin/     Login, dashboard, biens + photos, demandes, agence, comptes
      ├─ core/      Services API/auth/admin, guards, intercepteurs, SEO
      └─ shared/    Header, footer, bouton WhatsApp, carte bien
```

## À personnaliser pour la vraie agence

1. Administration → **Informations de l'agence** : nom, ville, téléphone, WhatsApp, adresse, horaires, à propos, logo, réseaux.
2. Administration → **Biens** : remplacer les 6 biens d'exemple par les vrais biens (prix DT, statuts, photos réelles, mise en avant).
3. Administration → **Comptes** : mot de passe du gérant + création du compte employé.
4. Production : `JWT_SECRET` fort, `CORS_ALLOWED_ORIGINS` = domaine public, `apiUrl` de production, HTTPS et sauvegarde automatique PostgreSQL (cf. section 5 du cahier des charges).

## Vérification effectuée

- Backend compilé (`mvnw package`, `mvnw test`) et **testé en conditions réelles** sur PostgreSQL : migrations Flyway, liste publique filtrable/triable, fiche et biens similaires, création de demande, connexions gérant/employé, tableau de bord, limite de 2 comptes, blocage employé (`403` suppression de bien et paramètres), création de bien avec référence automatique (`REF-0009`), **limite de 15 photos** (16ᵉ refusée), réordonnancement + photo principale persistés, téléversement d'image, bien vendu retiré de la liste mais fiche toujours accessible.
- Frontend compilé en production (`npm run build`) et servi en développement (`npm start`, port 4200) : HTTP 200.
