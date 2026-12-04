-- 4 voyages de démo en plus de Rome, pensés pour la présentation :
--   - Munich (17-20.12.2026) : EN COURS le jour de la soutenance -> bandeau
--     "prochain voyage", jour actuel sélectionné, budget ORANGE (~88 %)
--   - Lisbonne (mars 2027) : à venir, 4 voyageurs, budget VERT
--   - Amsterdam (avril 2027) : à venir, budget DÉPASSÉ (rouge)
--   - Paris (juin 2026) : PASSÉ -> section "Passés" du dashboard
-- Chaque voyage a aussi une étape sans position (l'hôtel) : numéro "–", pas
-- de point sur la carte, mais son coût compte dans le budget.
--
-- Comment l'utiliser (comme demo-rome.sql) :
-- 1. Supabase > ton projet TravelFlow > SQL Editor > New query
-- 2. colle tout ce fichier, vérifie l'e-mail juste en dessous
-- 3. Run
-- On peut le relancer : il supprime d'abord les voyages de démo (mêmes titres)

do $$
declare
  mon_email text := 'fabio.sampaolo@rpn.ch'; -- <- ton compte TravelFlow
  mon_id uuid;
  v bigint;
begin
  select id into mon_id from auth.users where email = mon_email;
  if mon_id is null then
    raise exception 'Aucun compte avec l''e-mail %', mon_email;
  end if;

  -- les étapes partent avec (on delete cascade)
  delete from trips where user_id = mon_id and titre in (
    'Marchés de Noël à Munich (démo)', 'Lisbonne entre amis (démo)',
    'Amsterdam à vélo (démo)', 'Week-end à Paris (démo)');

  -- ---------- Munich : en cours pendant la soutenance, budget orange ----------
  insert into trips (user_id, titre, destination, date_debut, date_fin, budget_total, voyageurs)
  values (mon_id, 'Marchés de Noël à Munich (démo)', 'Munich, Allemagne', '2026-12-17', '2026-12-20', 700, 2)
  returning id into v;

  insert into steps (trip_id, jour, heure, titre, notes, cout, latitude, longitude) values
    (v, '2026-12-17', null, 'Hôtel près de la gare (3 nuits)', 'Déjà payé. Pas sur la carte.', 300, null, null),
    (v, '2026-12-17', '11:00', 'Gare centrale de Munich', 'Arrivée en train depuis Zurich.', 0, 48.1402, 11.5600),
    (v, '2026-12-17', '14:00', 'Marienplatz', 'Le grand marché de Noël + le carillon à 17h.', 25, 48.1374, 11.5755),
    (v, '2026-12-17', '15:30', 'Frauenkirche', 'Les deux tours de la ville.', 0, 48.1386, 11.5736),
    (v, '2026-12-17', '19:30', 'Hofbräuhaus', 'Souper bavarois, réserver une table.', 70, 48.1376, 11.5799),
    (v, '2026-12-18', '10:00', 'Résidence de Munich', 'Le palais des rois de Bavière.', 20, 48.1414, 11.5786),
    (v, '2026-12-18', '12:30', 'Viktualienmarkt', 'Dîner au marché.', 30, 48.1351, 11.5762),
    (v, '2026-12-18', '14:30', 'Deutsches Museum', 'Prévoir 3 heures au moins.', 30, 48.1299, 11.5834),
    (v, '2026-12-18', '19:00', 'Souper au Weisses Bräuhaus', '', 80, 48.1366, 11.5784),
    (v, '2026-12-19', '10:00', 'Château de Nymphenburg', 'Parc gelé en hiver, très joli.', 40, 48.1583, 11.5033),
    (v, '2026-12-19', '14:00', 'BMW Welt', 'Entrée gratuite.', 0, 48.1771, 11.5562),
    (v, '2026-12-19', '16:00', 'Parc olympique de Munich', 'Monter à la tour pour le coucher de soleil.', 22, 48.1755, 11.5518),
    (v, '2026-12-20', '10:00', 'Englischer Garten', 'Balade avant le train du retour.', 0, 48.1642, 11.6056);
  -- total 617 CHF sur 700 -> 88 % (orange)

  -- ---------- Lisbonne : à venir, à 4, budget vert, un jour vide ----------
  insert into trips (user_id, titre, destination, date_debut, date_fin, budget_total, voyageurs)
  values (mon_id, 'Lisbonne entre amis (démo)', 'Lisbonne, Portugal', '2027-03-12', '2027-03-16', 1600, 4)
  returning id into v;

  insert into steps (trip_id, jour, heure, titre, notes, cout, latitude, longitude) values
    (v, '2027-03-12', null, 'Appartement dans l''Alfama (4 nuits)', 'Pour 4, réservé.', 480, null, null),
    (v, '2027-03-12', '15:00', 'Praça do Comércio', 'Point de départ, au bord du Tage.', 0, 38.7075, -9.1364),
    (v, '2027-03-12', '16:30', 'Elevador de Santa Justa', '', 6, 38.7121, -9.1394),
    (v, '2027-03-12', '20:00', 'Bairro Alto', 'Souper + fado.', 45, 38.7130, -9.1450),
    (v, '2027-03-13', '09:30', 'Tour de Belém', '', 10, 38.6916, -9.2160),
    (v, '2027-03-13', '11:00', 'Monastère des Hiéronymites', '', 12, 38.6979, -9.2068),
    (v, '2027-03-13', '13:00', 'Pastéis de Belém', 'LES pastéis de nata.', 8, 38.6975, -9.2032),
    (v, '2027-03-13', '16:00', 'LX Factory', 'Boutiques et street-art.', 20, 38.7037, -9.1785),
    (v, '2027-03-14', '10:00', 'Château Saint-Georges', 'Vue sur toute la ville.', 15, 38.7139, -9.1335),
    (v, '2027-03-14', '12:00', 'Alfama', 'Se perdre dans les ruelles.', 0, 38.7118, -9.1300),
    (v, '2027-03-14', '15:00', 'Tramway 28', 'Le prendre au départ (Martim Moniz) pour avoir une place.', 3, 38.7163, -9.1362),
    (v, '2027-03-14', '18:30', 'Miradouro de Santa Catarina', 'Coucher de soleil.', 0, 38.7094, -9.1476),
    (v, '2027-03-15', '10:00', 'Palais national de Pena', 'Excursion à Sintra en train (40 min).', 20, 38.7876, -9.3906),
    (v, '2027-03-15', '14:00', 'Quinta da Regaleira', 'Le puits initiatique, à 1 km du palais.', 15, 38.7963, -9.3961),
    -- jour 5 : tout à l'est, près de l'aéroport (sinon la carte trace une
    -- grande ligne droite Sintra -> Océanorium dans la même journée)
    (v, '2027-03-16', '10:00', 'Océanorium de Lisbonne', '', 25, 38.7635, -9.0937),
    (v, '2027-03-16', '15:00', 'Aéroport Humberto-Delgado', 'Vol retour à 17h.', 0, 38.7742, -9.1342);
  -- total 659 CHF sur 1600 -> 41 % (vert), soit 400 CHF de budget par personne

  -- ---------- Amsterdam : à venir, budget dépassé ----------
  insert into trips (user_id, titre, destination, date_debut, date_fin, budget_total, voyageurs)
  values (mon_id, 'Amsterdam à vélo (démo)', 'Amsterdam, Pays-Bas', '2027-04-23', '2027-04-25', 300, 1)
  returning id into v;

  insert into steps (trip_id, jour, heure, titre, notes, cout, latitude, longitude) values
    (v, '2027-04-23', null, 'Auberge de jeunesse (2 nuits)', '', 180, null, null),
    (v, '2027-04-23', '10:00', 'Dam', 'Arrivée, location du vélo à côté.', 30, 52.3731, 4.8926),
    (v, '2027-04-23', '12:00', 'Maison d''Anne Frank', 'Billets en ligne 6 semaines avant !', 16, 52.3752, 4.8840),
    (v, '2027-04-23', '15:00', 'Jordaan', 'Canaux et petits cafés.', 0, 52.3740, 4.8810),
    (v, '2027-04-24', '09:30', 'Rijksmuseum', 'La Ronde de nuit.', 25, 52.3600, 4.8852),
    (v, '2027-04-24', '13:00', 'Musée Van Gogh', '', 22, 52.3584, 4.8811),
    (v, '2027-04-24', '16:00', 'Vondelpark', 'Pique-nique si beau temps.', 0, 52.3580, 4.8686),
    (v, '2027-04-25', '10:00', 'Heineken Experience', '', 23, 52.3578, 4.8918),
    (v, '2027-04-25', '14:00', 'A''DAM Lookout', 'La balançoire au-dessus du vide.', 17.5, 52.3842, 4.9020);
  -- total 313.50 CHF sur 300 -> dépassé de 13.50 CHF (rouge)

  -- ---------- Paris : voyage passé ----------
  insert into trips (user_id, titre, destination, date_debut, date_fin, budget_total, voyageurs)
  values (mon_id, 'Week-end à Paris (démo)', 'Paris, France', '2026-06-05', '2026-06-07', 600, 2)
  returning id into v;

  insert into steps (trip_id, jour, heure, titre, notes, cout, latitude, longitude) values
    (v, '2026-06-05', null, 'Hôtel à Saint-Germain (2 nuits)', '', 260, null, null),
    (v, '2026-06-05', '14:00', 'Tour Eiffel', 'Montée au 2e étage à pied.', 29, 48.8584, 2.2945),
    (v, '2026-06-05', '18:00', 'Arc de triomphe de l''Étoile', '', 16, 48.8738, 2.2950),
    (v, '2026-06-06', '09:00', 'Musée du Louvre', 'Entrée par le Carrousel, moins de queue.', 22, 48.8606, 2.3376),
    (v, '2026-06-06', '14:30', 'Cathédrale Notre-Dame de Paris', 'Rouverte depuis décembre 2024.', 0, 48.8530, 2.3499),
    (v, '2026-06-06', '17:00', 'Jardin du Luxembourg', '', 0, 48.8462, 2.3372),
    (v, '2026-06-07', '10:00', 'Musée d''Orsay', '', 16, 48.8600, 2.3266),
    (v, '2026-06-07', '15:00', 'Basilique du Sacré-Cœur de Montmartre', 'Vue sur Paris.', 0, 48.8867, 2.3431);
  -- total 343 CHF sur 600 -> 57 % (vert)
end $$;
