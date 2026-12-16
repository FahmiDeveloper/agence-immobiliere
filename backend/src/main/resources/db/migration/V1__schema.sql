-- Agence Immo - schema initial
-- PostgreSQL 14+

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL CHECK (role IN ('MANAGER', 'EMPLOYEE')),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE properties (
    id            BIGSERIAL PRIMARY KEY,
    reference     VARCHAR(20) UNIQUE,
    title         VARCHAR(180)  NOT NULL,
    description   TEXT          NOT NULL,
    offer_type    VARCHAR(20)   NOT NULL CHECK (offer_type IN ('VENTE', 'LOCATION')),
    property_type VARCHAR(30)   NOT NULL CHECK (property_type IN ('APPARTEMENT', 'MAISON', 'VILLA', 'TERRAIN', 'LOCAL_COMMERCIAL')),
    status        VARCHAR(20)   NOT NULL DEFAULT 'DISPONIBLE' CHECK (status IN ('DISPONIBLE', 'RESERVE', 'VENDU', 'LOUE')),
    price         NUMERIC(14, 2) NOT NULL CHECK (price >= 0),
    area          INTEGER,
    rooms         INTEGER,
    bedrooms      INTEGER,
    bathrooms     INTEGER,
    city          VARCHAR(100)  NOT NULL,
    neighborhood  VARCHAR(120),
    address       VARCHAR(255),
    latitude      DOUBLE PRECISION,
    longitude     DOUBLE PRECISION,
    features      TEXT,
    published     BOOLEAN       NOT NULL DEFAULT FALSE,
    hidden        BOOLEAN       NOT NULL DEFAULT FALSE,
    featured      BOOLEAN       NOT NULL DEFAULT FALSE,
    view_count    BIGINT        NOT NULL DEFAULT 0,
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_properties_public ON properties (published, hidden, status);
CREATE INDEX idx_properties_offer_type ON properties (offer_type);
CREATE INDEX idx_properties_property_type ON properties (property_type);
CREATE INDEX idx_properties_city ON properties (LOWER(city));
CREATE INDEX idx_properties_price ON properties (price);
CREATE INDEX idx_properties_created_at ON properties (created_at DESC);

CREATE TABLE property_images (
    id          BIGSERIAL PRIMARY KEY,
    property_id BIGINT       NOT NULL REFERENCES properties (id) ON DELETE CASCADE,
    url         VARCHAR(500) NOT NULL,
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_property_images_property ON property_images (property_id, sort_order);

CREATE TABLE client_requests (
    id           BIGSERIAL PRIMARY KEY,
    property_id  BIGINT REFERENCES properties (id) ON DELETE SET NULL,
    full_name    VARCHAR(120) NOT NULL,
    phone        VARCHAR(40)  NOT NULL,
    message      TEXT         NOT NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'NOUVELLE' CHECK (status IN ('NOUVELLE', 'EN_COURS', 'TRAITEE')),
    private_note VARCHAR(500),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_client_requests_status ON client_requests (status);
CREATE INDEX idx_client_requests_created_at ON client_requests (created_at DESC);
CREATE INDEX idx_client_requests_property ON client_requests (property_id);

CREATE TABLE agency_settings (
    id            BIGINT PRIMARY KEY,
    agency_name   VARCHAR(160) NOT NULL,
    slogan        VARCHAR(200),
    phone         VARCHAR(40),
    whatsapp      VARCHAR(40),
    email         VARCHAR(160),
    address       VARCHAR(255),
    city          VARCHAR(100),
    hours         VARCHAR(200),
    about_text    TEXT,
    logo_url      VARCHAR(500),
    facebook_url  VARCHAR(500),
    instagram_url VARCHAR(500),
    latitude      DOUBLE PRECISION,
    longitude     DOUBLE PRECISION,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
