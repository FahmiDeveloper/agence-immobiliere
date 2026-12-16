# Base de données — Agence Immo

La base PostgreSQL est créée et maintenue par **Flyway** au démarrage du backend.
Aucun script manuel n'est nécessaire : les migrations sont exécutées automatiquement.

## Configuration par défaut

| Paramètre | Valeur |
|---|---|
| Hôte | `localhost` |
| Port | `5432` |
| Base | `agence_immo` |
| Utilisateur | `postgres` |
| Mot de passe | `postgresqldb` |
| Schéma | `public` |

Ces valeurs peuvent être surchargées par les variables d'environnement
`DB_URL`, `DB_USERNAME` et `DB_PASSWORD`.

## Migrations

| Fichier | Rôle |
|---|---|
| `V1__schema.sql` | Création des tables, contraintes et index |
| `V2__seed_demo.sql` | Comptes, paramètres, biens, photos et demandes de démonstration |

Elles se trouvent dans :

```
backend/src/main/resources/db/migration/
```

Flyway enregistre l'historique dans la table `flyway_schema_history`.
**Ne modifiez jamais une migration déjà appliquée** : ajoutez un nouveau fichier
`V3__...sql` pour faire évoluer le schéma.

## Schéma

### `users`

Comptes de l'espace agence (2 comptes prévus par le cahier des charges).

- `role` : `MANAGER` ou `EMPLOYEE`
- `active` : permet de désactiver un compte sans le supprimer
- `password_hash` : hash BCrypt

### `properties`

Annonces immobilières.

- `reference` : généré automatiquement (`AI-0001`, `AI-0002`…)
- `offer_type` : `VENTE` ou `LOCATION`
- `property_type` : `APPARTEMENT`, `MAISON`, `VILLA`, `TERRAIN`, `LOCAL_COMMERCIAL`
- `status` : `DISPONIBLE`, `RESERVE`, `VENDU`, `LOUE`
- `features` : équipements stockés sous forme de texte séparé par `|`
- `published`, `hidden`, `featured` : pilotage de la visibilité
- `view_count` : compteur de consultations

### `property_images`

Photos d'un bien, liées par `property_id` avec suppression en cascade.

- `sort_order` : ordre d'affichage ; `0` correspond à la photo principale
- maximum 15 photos par bien (contrôlé par l'API)

### `client_requests`

Demandes envoyées depuis le site public.

- `property_id` : bien concerné, ou `NULL` pour une demande générale
- `status` : `NOUVELLE`, `EN_COURS`, `TRAITEE`
- `private_note` : note interne visible uniquement dans l'espace agence

### `agency_settings`

Paramètres de l'agence (une seule ligne, `id = 1`) : coordonnées, horaires,
texte de présentation, logo, réseaux sociaux et coordonnées GPS.

## Réinitialisation complète

> ⚠️ Cette opération supprime toutes les données.

```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

Redémarrez ensuite le backend : Flyway recrée le schéma et recharge les
données de démonstration.

## Sauvegarde / restauration

Sauvegarde :

```bash
pg_dump -U agence -h localhost -d agence_immo -F c -f agence-immo-backup.dump
```

Restauration :

```bash
pg_restore -U agence -h localhost -d agence_immo --clean agence-immo-backup.dump
```

Pensez également à sauvegarder le dossier `backend/uploads/` qui contient les
photos envoyées via l'espace agence.
