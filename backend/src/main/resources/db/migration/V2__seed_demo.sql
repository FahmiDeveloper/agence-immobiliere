-- Donnees de demonstration Agence Immo
-- Comptes :
--   gerant@agence-immo.tn  / AgenceImmo2026!
--   employe@agence-immo.tn / Employe2026!

INSERT INTO users (full_name, email, password_hash, role, active) VALUES
('Direction Agence Immo', 'gerant@agence-immo.tn', '$2a$10$m6ISC99ODP/cE6g0oRcIaeufpRZTSnPB2Lv4u/mo0caRHU//RM63y', 'MANAGER', TRUE),
('Employe Agence Immo', 'employe@agence-immo.tn', '$2b$10$BfQpzV2tbhvyv.9e.xCet.WVk5/1jp.hrgu2Km4H2ouMtaBSABmY.', 'EMPLOYEE', TRUE);

INSERT INTO agency_settings (
    id, agency_name, slogan, phone, whatsapp, email, address, city, hours,
    about_text, logo_url, facebook_url, instagram_url, latitude, longitude
) VALUES (
    1,
    'Agence Immo',
    'L''immobilier de confiance à Médenine et dans le Sud tunisien',
    '+216 75 640 200',
    '+216 20 640 200',
    'contact@agence-immo.tn',
    'Avenue Habib Bourguiba, Centre-ville',
    'Médenine',
    'Lundi – Samedi : 8h30 – 18h30',
    'Fondée à Médenine, l''Agence Immo accompagne depuis plusieurs années les familles et les investisseurs dans leurs projets immobiliers dans le Sud tunisien. Vente, location, terrains et locaux commerciaux : notre équipe connaît le terrain et vous propose des biens sélectionnés avec soin. Notre priorité est une relation de confiance, transparente et proche de nos clients, en Tunisie comme à l''étranger.',
    NULL,
    'https://www.facebook.com/agenceimmo',
    NULL,
    33.3549,
    10.5055
);

INSERT INTO properties (
    id, reference, title, description, offer_type, property_type, status, price, area,
    rooms, bedrooms, bathrooms, city, neighborhood, address, latitude, longitude,
    features, published, hidden, featured, view_count, created_at, updated_at
) VALUES
(1, 'AI-0001', 'Villa moderne avec piscine à Médenine',
 'Située dans la zone touristique de Médenine, cette villa contemporaine de 280 m² offre un cadre de vie exceptionnel. Elle dispose d''un grand séjour lumineux, d''une cuisine équipée, de quatre chambres dont une suite parentale, et d''une piscine privée entourée d''un jardin arboré. Idéale pour une famille ou comme résidence secondaire, à quelques minutes du centre-ville et des commerces.',
 'VENTE', 'VILLA', 'DISPONIBLE', 485000.00, 280, 7, 4, 3,
 'Médenine', 'Zone touristique', 'Route de la Zone Touristique', 33.3792, 10.5421,
 'Piscine privée,Jardin,Climatisation,Parking,Garage,Cuisine équipée,Suite parentale,Vue dégagée',
 TRUE, FALSE, TRUE, 148, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),

(2, 'AI-0002', 'Appartement S+3 lumineux au centre-ville',
 'Appartement de 120 m² au troisième étage d''un immeuble bien entretenu, en plein centre de Médenine. Il comprend un séjour spacieux, trois chambres, deux salles de bain et un balcon ensoleillé. L''ascenseur, le parking et la climatisation en font un bien confortable, proche de toutes les commodités : banques, écoles, marché et administrations.',
 'VENTE', 'APPARTEMENT', 'DISPONIBLE', 165000.00, 120, 4, 3, 2,
 'Médenine', 'Centre-ville', 'Avenue Habib Bourguiba', 33.3549, 10.5055,
 'Ascenseur,Balcon,Climatisation,Parking,Cuisine équipée,Proche commodités',
 TRUE, FALSE, TRUE, 96, NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),

(3, 'AI-0003', 'Maison traditionnelle rénovée à Djerba',
 'Charmante maison djerbienne entièrement rénovée, à deux pas du marché de Houmt Souk. Ses murs blanchis à la chaux, sa cour intérieure et son patio ombragé lui donnent un caractère authentique. La maison compte trois chambres, une grande cuisine, deux salles de bain et une terrasse sur le toit avec vue sur les ruelles du village. Un véritable coup de cœur.',
 'VENTE', 'MAISON', 'DISPONIBLE', 320000.00, 180, 5, 3, 2,
 'Djerba', 'Houmt Souk', 'Rue du Marché', 33.8756, 10.8579,
 'Cour intérieure,Terrasse,Puits,Climatisation,Proche plage,Authentique',
 TRUE, FALSE, TRUE, 84, NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'),

(4, 'AI-0004', 'Terrain constructible de 600 m²',
 'Terrain constructible de 600 m² sur la route de Gabès, à 5 minutes du centre de Médenine. Le terrain est plat, clôturé et dispose d''un accès direct à la route goudronnée, avec eau et électricité à proximité. Titre bleu en règle. Une excellente opportunité pour construire une maison familiale ou un petit projet d''investissement.',
 'VENTE', 'TERRAIN', 'DISPONIBLE', 95000.00, 600, NULL, NULL, NULL,
 'Médenine', 'Route de Gabès', 'Route de Gabès, km 3', 33.3415, 10.4890,
 'Titre bleu,Clôturé,Accès goudronné,Proche commodités,Constructible',
 TRUE, FALSE, TRUE, 72, NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'),

(5, 'AI-0005', 'Local commercial en centre-ville',
 'Local commercial de 65 m² avec une belle vitrine sur l''avenue Habib Bourguiba, dans la zone la plus passante de Médenine. Il se compose d''un espace de vente, d''une réserve et d''un WC. Climatisation installée, rideau métallique et éclairage LED. Idéal pour un commerce de détail, un cabinet ou une agence.',
 'LOCATION', 'LOCAL_COMMERCIAL', 'DISPONIBLE', 900.00, 65, 2, NULL, 1,
 'Médenine', 'Centre-ville', 'Avenue Habib Bourguiba', 33.3552, 10.5060,
 'Vitrine,Climatisation,WC,Emplacement stratégique,Rideau métallique',
 TRUE, FALSE, FALSE, 65, NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days'),

(6, 'AI-0006', 'Appartement meublé vue mer à Djerba',
 'Bel appartement meublé de 95 m² à Midoun, avec une terrasse donnant sur la mer. Il comprend deux chambres, un séjour ouvert sur une cuisine équipée et une salle de bain. La résidence dispose d''une piscine commune et d''un accès direct à la plage. Location possible à l''année ou pour la saison, idéal pour les Tunisiens résidant à l''étranger.',
 'LOCATION', 'APPARTEMENT', 'DISPONIBLE', 1400.00, 95, 3, 2, 1,
 'Djerba', 'Midoun', 'Zone touristique de Midoun', 33.8081, 11.0467,
 'Meublé,Vue mer,Terrasse,Climatisation,Piscine commune,Accès plage',
 TRUE, FALSE, TRUE, 120, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

(7, 'AI-0007', 'Villa de charme à deux pas de la mer à Zarzis',
 'Villa de 220 m² édifiée sur un terrain de 500 m², à quelques mètres de la plage de Zarzis. Elle offre un séjour très lumineux, quatre chambres, trois salles de bain, une cuisine américaine et une grande terrasse ombragée. Le jardin méditerranéen et la piscine créent un cadre paisible, parfait pour les vacances en famille.',
 'VENTE', 'VILLA', 'DISPONIBLE', 395000.00, 220, 6, 4, 3,
 'Zarzis', 'Bord de mer', 'Route de la Plage', 33.5039, 11.1122,
 'Jardin,Piscine,Terrasse,Vue mer,Climatisation,Garage',
 TRUE, FALSE, FALSE, 58, NOW() - INTERVAL '18 days', NOW() - INTERVAL '18 days'),

(8, 'AI-0008', 'Studio moderne meublé',
 'Studio de 45 m² entièrement meublé et rénové, situé dans la cité Ennasr à Médenine. Il dispose d''une kitchenette équipée, d''une salle de bain moderne et d''un balcon. Chauffage et climatisation. Proche de l''université, des transports et des commerces. Parfait pour un étudiant ou un jeune actif.',
 'LOCATION', 'APPARTEMENT', 'DISPONIBLE', 550.00, 45, 1, 1, 1,
 'Médenine', 'Cité Ennasr', 'Cité Ennasr', 33.3600, 10.5100,
 'Meublé,Climatisation,Kitchenette,Balcon,Proche université',
 TRUE, FALSE, FALSE, 41, NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days'),

(9, 'AI-0009', 'Maison de ville avec jardin à Ben Gardane',
 'Maison de ville de 150 m² avec un jardin privatif, au centre de Ben Gardane. Elle comprend un séjour, trois chambres, deux salles de bain et une cuisine indépendante. Le jardin, planté d''oliviers et de bougainvilliers, offre un espace agréable pour les enfants. Parking disponible devant la maison.',
 'VENTE', 'MAISON', 'RESERVE', 210000.00, 150, 5, 3, 2,
 'Ben Gardane', 'Centre', 'Rue de la Poste', 33.2579, 11.2196,
 'Jardin,Terrasse,Climatisation,Parking,Cuisine indépendante',
 TRUE, FALSE, FALSE, 33, NOW() - INTERVAL '22 days', NOW() - INTERVAL '22 days'),

(10, 'AI-0010', 'Villa panoramique avec piscine à Aghir',
 'Somptueuse villa de 310 m² sur les hauteurs d''Aghir, à Djerba. La vue panoramique sur la mer est visible depuis le séjour, la terrasse et les cinq chambres. Elle dispose d''une piscine à débordement, d''un jardin paysager, d''une cuisine haut de gamme et d''un garage double. Un bien rare, livré prêt à vivre.',
 'VENTE', 'VILLA', 'VENDU', 620000.00, 310, 8, 5, 4,
 'Djerba', 'Aghir', 'Route d''Aghir', 33.7583, 11.0389,
 'Piscine à débordement,Vue panoramique,Jardin,Garage double,Climatisation,Cuisine haut de gamme',
 TRUE, FALSE, FALSE, 27, NOW() - INTERVAL '30 days', NOW() - INTERVAL '6 days'),

(11, 'AI-0011', 'Appartement S+2 proche des commodités',
 'Appartement de 80 m² au deuxième étage, dans une résidence calme de la cité El Amel. Il comprend deux chambres, un séjour, une cuisine équipée, une salle de bain et un balcon. Parking et ascenseur dans l''immeuble. À proximité immédiate des écoles, de la pharmacie et des commerces.',
 'LOCATION', 'APPARTEMENT', 'DISPONIBLE', 750.00, 80, 3, 2, 1,
 'Médenine', 'Cité El Amel', 'Cité El Amel', 33.3500, 10.5000,
 'Balcon,Climatisation,Parking,Ascenseur,Proche écoles',
 TRUE, FALSE, FALSE, 22, NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days'),

(12, 'AI-0012', 'Local commercial sur route principale à Zarzis',
 'Local commercial de 90 m² sur la route principale de Zarzis, avec un fort passage quotidien. Espace de vente de 70 m², réserve et WC. Grande vitrine, parking devant le local. Disponible immédiatement. Ce bien est en cours de préparation de fiche et n''est pas encore publié.',
 'VENTE', 'LOCAL_COMMERCIAL', 'DISPONIBLE', 185000.00, 90, 2, NULL, 1,
 'Zarzis', 'Centre', 'Route principale', 33.5020, 11.1100,
 'Vitrine,Parking,Route principale,Disponible immédiatement',
 FALSE, FALSE, FALSE, 0, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day');

INSERT INTO property_images (property_id, url, sort_order) VALUES
(1, '/sample/villa-1.svg', 0), (1, '/sample/villa-2.svg', 1), (1, '/sample/villa-3.svg', 2),
(2, '/sample/apartment-1.svg', 0), (2, '/sample/apartment-2.svg', 1), (2, '/sample/studio-1.svg', 2),
(3, '/sample/house-1.svg', 0), (3, '/sample/house-2.svg', 1), (3, '/sample/villa-2.svg', 2),
(4, '/sample/land-1.svg', 0),
(5, '/sample/commercial-1.svg', 0), (5, '/sample/commercial-2.svg', 1),
(6, '/sample/apartment-2.svg', 0), (6, '/sample/apartment-3.svg', 1), (6, '/sample/villa-3.svg', 2),
(7, '/sample/villa-2.svg', 0), (7, '/sample/villa-1.svg', 1), (7, '/sample/villa-3.svg', 2),
(8, '/sample/studio-1.svg', 0), (8, '/sample/apartment-1.svg', 1),
(9, '/sample/house-2.svg', 0), (9, '/sample/house-1.svg', 1),
(10, '/sample/villa-3.svg', 0), (10, '/sample/villa-1.svg', 1), (10, '/sample/villa-2.svg', 2),
(11, '/sample/apartment-3.svg', 0), (11, '/sample/apartment-1.svg', 1), (11, '/sample/apartment-2.svg', 2),
(12, '/sample/commercial-2.svg', 0), (12, '/sample/commercial-1.svg', 1);

INSERT INTO client_requests (property_id, full_name, phone, message, status, private_note, created_at, updated_at) VALUES
(1, 'Mohamed Ben Ali', '+216 98 214 365', 'Bonjour, je souhaite visiter la villa avec piscine. Est-elle toujours disponible ?', 'NOUVELLE', NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
(6, 'Samia Trabelsi', '+216 22 458 790', 'Bonjour, la location est-elle possible à partir du mois prochain pour une durée de 6 mois ?', 'NOUVELLE', NULL, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),
(3, 'Youssef Mansour', '+216 55 102 334', 'Je suis intéressé par la maison à Djerba. Pouvez-vous m''envoyer plus de photos ?', 'EN_COURS', 'Rappelé le 12/11, photos envoyées par WhatsApp.', NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days'),
(NULL, 'Ines Bouazizi', '+216 97 330 120', 'Bonjour, je cherche un appartement à louer à Médenine pour ma fille étudiante. Merci de me contacter.', 'TRAITEE', 'Dossier transmis, cliente recontactée.', NOW() - INTERVAL '5 days', NOW() - INTERVAL '4 days'),
(7, 'Karim Jaziri', '+216 21 880 447', 'La villa à Zarzis est-elle négociable ? Je peux me déplacer ce week-end.', 'EN_COURS', NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
(9, 'Leila Ben Salah', '+216 46 552 098', 'Bonjour, la maison est réservée ? Je souhaiterais une visite.', 'TRAITEE', 'Visite effectuée le 10/11.', NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days');

SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('properties', 'id'), (SELECT MAX(id) FROM properties));
SELECT setval(pg_get_serial_sequence('property_images', 'id'), (SELECT MAX(id) FROM property_images));
SELECT setval(pg_get_serial_sequence('client_requests', 'id'), (SELECT MAX(id) FROM client_requests));
