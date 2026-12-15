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
