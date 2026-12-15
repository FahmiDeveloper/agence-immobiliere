-- Schema complet (lecture manuelle). En pratique, Flyway applique automatiquement V1+V2 au demarrage du backend.

-- Agence Immobiliere - schema initial (PostgreSQL)
-- Applique automatiquement par Flyway au demarrage du backend.

CREATE TABLE app_user (
    id            BIGSERIAL PRIMARY KEY,
    nom           VARCHAR(120) NOT NULL,
    email         VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL CHECK (role IN ('GERANT', 'EMPLOYE')),
    actif         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE agence_settings (
    id             BIGSERIAL PRIMARY KEY,
    nom_agence     VARCHAR(160) NOT NULL,
    ville          VARCHAR(80),
    slogan         VARCHAR(255),
    telephone      VARCHAR(40),
    whatsapp       VARCHAR(40),
    email          VARCHAR(180),
    adresse        VARCHAR(255),
    horaires       TEXT,
    a_propos       TEXT,
    maps_query     VARCHAR(255),
    logo_url       VARCHAR(500),
    facebook_url   VARCHAR(500),
    instagram_url  VARCHAR(500),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bien (
    id             BIGSERIAL PRIMARY KEY,
    reference      VARCHAR(40) NOT NULL UNIQUE,
    titre          VARCHAR(220) NOT NULL,
    type_offre     VARCHAR(12) NOT NULL CHECK (type_offre IN ('VENTE', 'LOCATION')),
    type_bien      VARCHAR(25) NOT NULL CHECK (type_bien IN ('APPARTEMENT', 'MAISON', 'VILLA', 'TERRAIN', 'LOCAL_COMMERCIAL')),
    prix           NUMERIC(14,2) NOT NULL,
    ville          VARCHAR(80),
    quartier       VARCHAR(120),
    surface        INTEGER,
    nb_pieces      INTEGER,
    chambres       INTEGER,
    salles_de_bain INTEGER,
    etage          VARCHAR(40),
    equipements    TEXT,
    description    TEXT,
    statut         VARCHAR(15) NOT NULL DEFAULT 'DISPONIBLE'
                   CHECK (statut IN ('DISPONIBLE', 'RESERVE', 'VENDU', 'LOUE')),
    visible        BOOLEAN NOT NULL DEFAULT TRUE,
    a_la_une       BOOLEAN NOT NULL DEFAULT FALSE,
    vues           BIGINT NOT NULL DEFAULT 0,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_bien_created ON bien(created_at DESC);
CREATE INDEX idx_bien_statut ON bien(statut);

CREATE TABLE photo_bien (
    id          BIGSERIAL PRIMARY KEY,
    bien_id     BIGINT NOT NULL REFERENCES bien(id) ON DELETE CASCADE,
    image_url   VARCHAR(800) NOT NULL,
    ordre       INTEGER NOT NULL DEFAULT 0,
    principale  BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX idx_photo_bien ON photo_bien(bien_id, ordre);

CREATE TABLE demande (
    id              BIGSERIAL PRIMARY KEY,
    nom             VARCHAR(160) NOT NULL,
    telephone       VARCHAR(40) NOT NULL,
    message         TEXT,
    bien_id         BIGINT REFERENCES bien(id) ON DELETE SET NULL,
    bien_titre      VARCHAR(220),
    bien_reference  VARCHAR(40),
    statut          VARCHAR(15) NOT NULL DEFAULT 'NOUVELLE'
                    CHECK (statut IN ('NOUVELLE', 'EN_COURS', 'TRAITEE')),
    note_interne    TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_demande_statut ON demande(statut);
CREATE INDEX idx_demande_created ON demande(created_at DESC);

-- ===== V2 donnees initiales =====
-- Contenu initial d'exemple, editable depuis l'administration (remplacer par les vrais biens de l'agence).
INSERT INTO agence_settings (nom_agence, ville, slogan, telephone, whatsapp, email, adresse, horaires, a_propos, maps_query)
VALUES (
  'Agence Immobiliere', 'Tunis',
  'Votre projet immobilier en Tunisie, en toute confiance',
  '+216 71 000 000', '+216 98 000 000', 'contact@agence-immo.tn',
  'Avenue Habib Bourguiba, Tunis',
  'Lundi - Vendredi : 08h30 - 17h30' || chr(10) || 'Samedi : 09h00 - 13h00',
  'Agence immobiliere a Tunis : vente et location d''appartements, maisons, villas, terrains et locaux commerciaux. Un accompagnement personnalise, des biens verifies et un suivi de votre projet jusqu''a la signature.',
  'Avenue Habib Bourguiba Tunis'
);

INSERT INTO bien (reference, titre, type_offre, type_bien, prix, ville, quartier, surface, nb_pieces, chambres, salles_de_bain, equipements, description, statut, visible, a_la_une, created_at) VALUES
 ('REF-0001', 'Villa moderne avec piscine a La Marsa', 'VENTE', 'VILLA', 850000, 'Tunis', 'La Marsa', 320, 6, 4, 3,
  'Piscine' || chr(10) || 'Jardin' || chr(10) || 'Climatisation centrale' || chr(10) || 'Garage double' || chr(10) || 'Chauffage central',
  'Belle villa contemporaine de 320 m2 sur un terrain arborÃ©, a quelques minutes de la mer : sejour lumineux ouvert sur le jardin et la piscine, suite parentale, 3 chambres, cuisine equipee.', 'DISPONIBLE', TRUE, TRUE, now() - interval '2 days'),
 ('REF-0002', 'Appartement S+2 au centre-ville', 'LOCATION', 'APPARTEMENT', 1400, 'Tunis', 'Belvedere', 95, 3, 2, 1,
  'Climatisation' || chr(10) || 'Ascenseur' || chr(10) || 'Balcon' || chr(10) || 'Cuisine equipee',
  'Appartement S+2 lumineux au 3e etage avec ascenseur, proche de toutes les commodites. Ideal pour un couple ou une petite famille.', 'DISPONIBLE', TRUE, TRUE, now() - interval '5 days'),
 ('REF-0003', 'Maison familiale a Ennasr', 'VENTE', 'MAISON', 420000, 'Ariana', 'Ennasr', 180, 5, 3, 2,
  'Jardin' || chr(10) || 'Terrasse' || chr(10) || 'Garage' || chr(10) || 'Climatisation',
  'Maison familiale sur deux niveaux : R+1, sejour, 3 chambres, jardin amenage et terrasse ensoleillee, dans un quartier residentiel calme.', 'DISPONIBLE', TRUE, FALSE, now() - interval '9 days'),
 ('REF-0004', 'Terrain constructible a Hammam Sousse', 'VENTE', 'TERRAIN', 180000, 'Sousse', 'Hammam Sousse', 600, NULL, NULL, NULL,
  'Vue mer partielle' || chr(10) || 'Titre bleu' || chr(10) || 'Viabilise (eau, electricite)' ,
  'Terrain plat de 600 m2 en zone residentielle, titre individuel, tous raccordements a proximite. Projet de villa ou investissement.', 'DISPONIBLE', TRUE, FALSE, now() - interval '14 days'),
 ('REF-0005', 'Local commercial centre Urbain Nord', 'LOCATION', 'LOCAL_COMMERCIAL', 3500, 'Tunis', 'Centre Urbain Nord', 120, 2, NULL, 1,
  'Vitrine' || chr(10) || 'Climatisation' || chr(10) || 'Reserve' || chr(10) || 'Place de parking',
  'Local commercial de 120 m2 avec grande vitrine sur avenue passante : convient aux commerces, agences et showrooms.', 'DISPONIBLE', TRUE, FALSE, now() - interval '20 days'),
 ('REF-0006', 'Appartement vue mer a Khezama', 'VENTE', 'APPARTEMENT', 390000, 'Sousse', 'Khezama', 110, 4, 3, 2,
  'Vue mer' || chr(10) || 'Terrasse' || chr(10) || 'Ascenseur' || chr(10) || 'Parking sous-sol',
  'Appartement S+3 avec vue mer depuis le salon et la terrasse, residence securisee avec parking en sous-sol. Vendu sous compromis.', 'RESERVE', TRUE, TRUE, now() - interval '26 days');

-- Photos d'exemple (remplacees par les vraies photos dans l'administration).
INSERT INTO photo_bien (bien_id, image_url, ordre, principale) VALUES
 (1, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80', 0, TRUE),
 (1, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80', 1, FALSE),
 (1, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80', 2, FALSE),
 (2, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80', 0, TRUE),
 (2, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80', 1, FALSE),
 (2, 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1400&q=80', 2, FALSE),
 (3, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1400&q=80', 0, TRUE),
 (3, 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1400&q=80', 1, FALSE),
 (4, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80', 0, TRUE),
 (5, 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80', 0, TRUE),
 (5, 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1400&q=80', 1, FALSE),
 (6, 'https://images.unsplash.com/photo-1502672260266-1c1e28a5c1d3?auto=format&fit=crop&w=1400&q=80', 0, TRUE),
 (6, 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1400&q=80', 1, FALSE);
