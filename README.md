# Agence Immo — Application complète

Application de gestion et de vitrine pour **l'Agence Immo** (Médenine, Tunisie).

- **Frontend** : Angular 22 (standalone, signals, zoneless), design responsive en français.
- **Backend** : Spring Boot 3.5 / Java 21, API REST sécurisée par JWT.
- **Base de données** : PostgreSQL 14+ avec migrations Flyway.
- **Stockage photos** : dossier local `uploads/` servi par le backend.

---

## 1. Contenu du projet

```
agence-immo/
├── backend/                 API Spring Boot (Maven wrapper inclus)
│   ├── src/main/java/tn/agenceimmo/backend/
│   ├── src/main/resources/db/migration/     V1 schema + V2 données de démo
│   ├── src/main/resources/static/sample/    Images SVG de démonstration
│   └── mvnw / mvnw.cmd
├── frontend/                Application Angular
│   └── src/app/
│       ├── public/          Site vitrine (accueil, biens, détail, à propos, contact)
│       ├── admin/           Espace agence sécurisé
│       ├── core/            Services, modèles, guards, intercepteurs
│       └── shared/          Header, footer, cartes, icônes, pagination…
├── database/                Documentation de la base
├── docker-compose.yml       PostgreSQL prêt à l'emploi
└── README.md
```

---

## 2. Prérequis

| Outil | Version conseillée |
|---|---|
| Java JDK | 21 |
| Node.js | 20 ou plus (testé avec 24) |
| npm | 10 ou plus |
| PostgreSQL | 14 ou plus (ou Docker) |
| Docker Desktop | facultatif, pour la base |

Maven n'est pas nécessaire : le wrapper `mvnw.cmd` (Windows) / `./mvnw` (macOS/Linux) est fourni.

---

## 3. Démarrage rapide

### 3.1 Base de données

**Option A — Docker (recommandé)**

```bash
docker compose up -d
```

PostgreSQL démarre sur le port `5432` avec :

- base : `agence_immo`
- utilisateur : `agence`
- mot de passe : `agence`

**Option B — PostgreSQL local**

Créez la base et l'utilisateur :

```sql
CREATE USER agence WITH PASSWORD 'agence';
CREATE DATABASE agence_immo OWNER agence;
```

Les tables et les données de démonstration sont créées automatiquement par Flyway au premier démarrage du backend.

### 3.2 Backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Sur macOS / Linux :

```bash
cd backend
./mvnw spring-boot:run
```

- API : <http://localhost:8080>
- Documentation Swagger : <http://localhost:8080/swagger-ui.html>
- Les photos envoyées sont enregistrées dans `backend/uploads/`.

Variables d'environnement utiles (facultatives) :

| Variable | Défaut |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/agence_immo` |
| `DB_USERNAME` | `agence` |
| `DB_PASSWORD` | `agence` |
| `SERVER_PORT` | `8080` |
| `JWT_SECRET` | valeur de développement à remplacer en production |
| `UPLOAD_DIR` | `uploads` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200,http://127.0.0.1:4200` |

> Si le port `8080` est déjà occupé sur votre machine, démarrez le backend avec `$env:SERVER_PORT='8081'` puis remplacez `apiUrl` par `http://localhost:8081` dans `frontend/src/environments/environment.ts`.

### 3.3 Frontend

```powershell
cd frontend
npm.cmd install
npm.cmd start
```

Sur macOS / Linux : `npm install` puis `npm start`.

- Site public : <http://localhost:4200>
- Espace agence : <http://localhost:4200/admin/login>

Le frontend appelle l'API sur `http://localhost:8080` (voir `src/environments/environment.ts`).

---

## 4. Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Gérante (MANAGER) | `gerant@agence-immo.tn` | `AgenceImmo2026!` |
| Employé (EMPLOYEE) | `employe@agence-immo.tn` | `Employe2026!` |

> Ces comptes sont créés par la migration `V2__seed_demo.sql`. Modifiez les mots de passe avant toute mise en production.

### Droits

| Action | Gérante | Employé |
|---|:---:|:---:|
| Créer / modifier un bien | ✅ | ✅ |
| Ajouter / réordonner / supprimer des photos | ✅ | ✅ |
| Publier, masquer, mettre à la une | ✅ | ✅ |
| **Supprimer un bien** | ✅ | ❌ |
| Gérer les demandes clients et notes privées | ✅ | ✅ |
| **Modifier les paramètres de l'agence** | ✅ | ❌ |
| **Créer un compte employé** | ✅ | ❌ |
| **Supprimer le compte employé** | ✅ | ❌ |

> Conformément au cahier des charges, la connexion est limitée à **2 comptes au total** : un gérant et un employé. Seule la gérante gère les comptes ; le compte gérant est protégé.

---

## 5. Fonctionnalités

### Site public (français, anglais, arabe, responsive)

- Sélecteur de langue dans l'en-tête public et dans la barre supérieure de l'espace agence : **Français / English / العربية**.
- Le choix est mémorisé dans le navigateur ; l'arabe bascule automatiquement le site en RTL (`dir="rtl"`).
- Toutes les libellés et messages de l'interface (site public + administration) sont traduits. Le contenu saisi par l'agence (biens, paramètres, textes de présentation) reste dans la langue dans laquelle il a été saisi.

- Accueil : logo, photo d'en-tête, recherche rapide, biens à la une, chiffres clés, présentation, témoignages, appel à l'action.
- Liste des biens : cartes avec photo, titre, prix en DT, localisation, surface et pièces.
- Filtres : vente / location, type de bien, ville, budget min/max, nombre de pièces minimum.
- Tri : plus récents, prix croissant/décroissant, surface.
- Fiche bien : galerie avec lightbox, description, caractéristiques, carte, biens similaires, compteur de vues.
- Contact WhatsApp prérempli avec la référence du bien.
- Formulaire de demande de visite / renseignement.
- Pages À propos et Contact (coordonnées, horaires, carte, formulaire).
- Bouton WhatsApp flottant, SEO de base et Open Graph.

### Espace agence sécurisé

- Connexion JWT sécurisée, limitée à 2 comptes au total (un gérant + un employé).
- Tableau de bord : nombre de biens, brouillons, biens masqués, demandes nouvelles, vues cumulées, biens les plus consultés.
- Gestion des biens : création, modification, statut (disponible / réservé / vendu / loué), publication, masquage, mise à la une.
- Jusqu'à 15 photos par bien, choix de la photo principale, réordonnancement par glisser-déposer ou flèches.
- Demandes clients : statut (nouvelle / en cours / traitée), note privée, appel et WhatsApp directs.
- Paramètres de l'agence : nom, slogan, présentation, téléphone, WhatsApp, e-mail, adresse, horaires, logo, coordonnées GPS, réseaux sociaux.
- Gestion des comptes : la gérante crée ou supprime le compte employé (2 comptes maximum au total).

### Règles métier importantes

- Un bien visible publiquement est `published = true`, `hidden = false` et `status` parmi `DISPONIBLE` / `RESERVE`.
- Les biens `VENDU` / `LOUE` restent consultables par lien direct mais n'apparaissent plus dans les listes.
- Un bien masqué ou en brouillon renvoie une page 404 côté public.
- Le compteur de vues s'incrémente à chaque consultation de la fiche publique.
- Marquer un bien vendu ou loué retire automatiquement sa mise à la une.

---

## 6. Principaux points d'entrée API

| Méthode | URL | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Connexion |
| `GET` | `/api/auth/me` | Profil courant |
| `GET` | `/api/public/properties` | Recherche publique |
| `GET` | `/api/public/properties/featured` | Biens à la une |
| `GET` | `/api/public/properties/{id}` | Détail public |
| `GET` | `/api/public/properties/{id}/similar` | Biens similaires |
| `GET` | `/api/public/settings` | Paramètres publics |
| `POST` | `/api/public/requests` | Envoyer une demande |
| `GET` | `/api/admin/properties` | Liste admin |
| `POST` | `/api/admin/properties` | Créer un bien |
| `PUT` | `/api/admin/properties/{id}` | Modifier un bien |
| `PATCH` | `/api/admin/properties/{id}/status` | Changer le statut |
| `PATCH` | `/api/admin/properties/{id}/flags` | Publier / masquer / une |
| `DELETE` | `/api/admin/properties/{id}` | Supprimer (gérante uniquement) |
| `POST` | `/api/admin/properties/{id}/images` | Ajouter une photo |
| `PUT` | `/api/admin/properties/{id}/images/order` | Réordonner les photos |
| `GET` | `/api/admin/requests` | Demandes clients |
| `PATCH` | `/api/admin/requests/{id}` | Statut / note privée |
| `GET` | `/api/admin/settings` | Paramètres admin |
| `PUT` | `/api/admin/settings` | Enregistrer (gérante) |
| `POST` | `/api/admin/settings/logo` | Logo (gérante) |
| `GET` | `/api/admin/dashboard` | Statistiques |
| `GET` | `/api/admin/users` | Comptes (gérante) |
| `POST` | `/api/admin/users` | Créer un employé (gérante, 2 comptes max) |
| `DELETE` | `/api/admin/users/{id}` | Supprimer le compte employé (gérante) |

La documentation interactive complète est disponible sur `/swagger-ui.html`.

---

## 7. Base de données

Les migrations Flyway se trouvent dans `backend/src/main/resources/db/migration/` :

- `V1__schema.sql` : tables `users`, `properties`, `property_images`, `client_requests`, `agency_settings`.
- `V2__seed_demo.sql` : comptes, paramètres de l'agence, 12 biens, photos et demandes de démonstration.

Pour repartir de zéro :

```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

Puis redémarrez le backend : Flyway recrée et réinitialise les données.

Plus de détails : [`database/README.md`](database/README.md).

---

## 8. Ouvrir dans VS Code

```powershell
code .
```

Des configurations sont fournies dans `.vscode/` :

- `launch.json` : lancer le backend Java et le frontend Chrome.
- `tasks.json` : tâches `backend: run`, `frontend: start`, `frontend: build`.
- `extensions.json` : extensions recommandées (Java, Angular, ESLint, Prettier).

Extensions minimales :

- Extension Pack for Java (Microsoft)
- Angular Language Service
- Prettier

---

## 9. Mise en production (résumé)

1. Définir un `JWT_SECRET` long et aléatoire.
2. Changer les mots de passe des comptes de démonstration.
3. Configurer une base PostgreSQL dédiée et un utilisateur restreint.
4. Construire le frontend : `npm.cmd run build` (le fichier `environment.production.ts` est utilisé automatiquement).
5. Servir `frontend/dist/frontend/browser` derrière un serveur web et proxyfier `/api`, `/uploads` et `/sample` vers le backend.
6. Sauvegarder régulièrement la base et le dossier `uploads/`.
7. Activer HTTPS et restreindre `CORS_ALLOWED_ORIGINS` au domaine réel.

---

## 10. Scripts utiles

| Dossier | Commande | Rôle |
|---|---|---|
| `backend` | `.\mvnw.cmd spring-boot:run` | Démarrer l'API |
| `backend` | `.\mvnw.cmd test` | Tests backend |
| `backend` | `.\mvnw.cmd clean package` | Construire le JAR |
| `frontend` | `npm.cmd start` | Serveur de développement |
| `frontend` | `npm.cmd run build` | Build de production |
| racine | `docker compose up -d` | Démarrer PostgreSQL |
| racine | `docker compose down` | Arrêter PostgreSQL |

---

© 2026 Agence Immo — Médenine, Tunisie.
