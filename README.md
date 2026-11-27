# TravelFlow

Planificateur de voyage réalisé en React dans le cadre du cours de dev web
(3e année).

L'appli permet de créer des voyages, d'y ajouter des étapes jour par jour, de
les placer sur une carte et de suivre le budget.

## Stack

- React + Vite
- Tailwind CSS
- react-router-dom (navigation)
- react-leaflet + MapLibre (carte, fond vectoriel OpenFreeMap / OpenStreetMap)
- lucide-react (icônes)
- Back-end : Supabase (auth + base PostgreSQL)
- APIs gratuites sans clé : Nominatim (géocodage), Photon (autocomplétion des
  destinations), Wikipédia et Wikidata (suggestions de lieux)
- Mise en ligne : Vercel + domaine travelflow.ch

## Lancer le projet

```
npm install
npm run dev
```

Puis ouvrir l'adresse affichée (par défaut http://localhost:5173).

Autres commandes :

```
npm run build     # build de production
npm run lint       # vérif du code
```

## Structure

```
src/
  components/   composants réutilisables (Navbar, TripCard, TripMap, StepForm,
                ExplorePanel, DestinationInput, TripSearchBar...)
  components/home/  morceaux de la page d'accueil
  pages/        les écrans (Home, Dashboard, TripDetail, Login, Signup, NewTrip, EditTrip)
  context/      AuthContext (qui est connecté)
  hooks/        useAuth, useLieux, useTheme, usePhotoDestination
  lib/          client Supabase, appels aux APIs (nominatim, photon, wikipedia, wikidata), cache, erreurs
                (traduction des messages Supabase), distance, couleurs des jours,
                dates, format
docs/            journal de bord (JournalDeBord.md), fiche de révision du code
                 (Fiche-comprendre-le-code.md) et captures d'écran
vercel.json      mise en ligne : toutes les adresses renvoient index.html
```

## En ligne

https://travelflow.ch (hébergé sur Vercel, mis à jour à chaque push sur
GitHub). Détails dans la page « Mise en ligne » du wiki.

## Configuration

Créer un fichier `.env.local` à la racine (non commit) avec :
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```
(valeurs dans Project Settings → Data API sur le dashboard Supabase)

## Avancement

- [x] Setup projet + Tailwind
- [x] Affichage de la liste des voyages
- [x] Page détail d'un voyage (étapes par jour)
- [x] Navigation entre pages (react-router)
- [x] Back-end / base de données (Supabase, tables trips + steps, RLS)
- [x] Authentification (inscription, connexion, déconnexion)
- [x] Espace personnel (Dashboard + TripDetail lisent les vraies données Supabase)
- [x] CRUD voyages complet (créer, modifier, supprimer)
- [x] Ajouter/supprimer une étape depuis l'interface
- [x] Carte interactive (marqueurs des étapes, fonds clair/sombre)
- [x] Budget (barre de progression, calcul réactif à partir des étapes)

**MVP du cahier des charges terminé.** En plus :

- [x] Page d'accueil publique + design refait (inspiré de TripkyGo)
- [x] Responsive (mobile → desktop)
- [x] Page voyage : planning + carte côte à côte, onglets Planning / Explorer / Budget
- [x] Clic sur la carte pour placer une étape, itinéraire du jour tracé
- [x] Suggestions de lieux (Wikipédia) avec catégories et recherche par mot-clé
- [x] Autocomplétion des destinations
- [x] Création rapide : destination, dates, nombre de voyageurs
- [x] Modifier / dupliquer / imprimer, recherche et tri des voyages
- [x] Mode clair / sombre
- [x] Suggestions de lieux directement dans le titre d'une étape
- [x] Optimisation : build découpé en plusieurs fichiers, pages chargées à la demande, cache des APIs

Reste à faire :

- [x] Logo (SVG) + favicon
- [x] Design étape 1 : page d'un voyage façon Wanderlog (photo, carte pleine hauteur, étapes avec trajet)
- [x] Design étape 2 : la carte (fond vectoriel OpenFreeMap, une couleur par jour, popups en fiche, bouton recentrer)
- [x] Voyage de démo (`supabase/demo-rome.sql`)
- [x] Design étape 3 : dashboard et accueil avec les vraies photos des destinations
- [x] Design étape 4 : formulaires (nouveau voyage, modifier, connexion, étape)
- [x] Relecture du code + tests à la main : 7 corrections (wiki « Tests et corrections »)
- [ ] Tests restants : mode clair partout, vrai téléphone, Firefox
- [ ] Mise en ligne sur https://travelflow.ch (Vercel)
- [ ] Préparation de la démo / soutenance
