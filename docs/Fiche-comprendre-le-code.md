# Fiche : comprendre le code de TravelFlow

Ma fiche pour réviser seul avant la soutenance du 18 décembre.

Comment la lire :
- les extraits de code viennent **de mon projet** ;
- `fichier:ligne` = où le trouver. Les lignes peuvent bouger un peu quand j'ajoute des commentaires : je cherche alors le **nom de la fonction** indiqué à côté (Ctrl+F dans VS Code) ;
- les questions de la partie 7 ont la réponse cachée : je réponds à voix haute **avant** de cliquer.

---

## Sommaire

1. [React en 1 page](#1-react-en-1-page)
2. [Le plan de l'appli](#2-le-plan-de-lappli)
3. [Les données](#3-les-données)
4. [5 parcours à savoir raconter](#4-5-parcours-à-savoir-raconter)
5. [Les APIs externes](#5-les-apis-externes)
6. [Pièges et choix techniques](#6-pièges-et-choix-techniques)
7. [Questions du prof : entraîne-toi](#7-questions-du-prof--entraîne-toi)
8. [Exercices pour vérifier que tu as compris](#8-exercices-pour-vérifier-que-tu-as-compris)

---

## 1. React en 1 page

L'idée de base, à toujours garder en tête :

> En PHP, le **serveur** fabrique la page HTML et l'envoie.
> En React, le serveur envoie une page **vide** (`index.html` avec `<div id="root"></div>`, ligne 37)
> et c'est **JavaScript dans le navigateur** qui dessine tout et le redessine quand une donnée change.

### 1.1 JSX

**En une phrase :** du HTML écrit dans du JavaScript. À la compilation, Vite le transforme en appels JavaScript.

**Comparaison PHP :** `<?= $prenom ?>` devient `{prenom}`. Et `class` devient `className` (car `class` est un mot réservé de JavaScript).

`src/pages/Dashboard.jsx:96-99` (dans `Dashboard`)
```jsx
<h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Mes voyages</h1>
<p className="text-slate-400 mt-1">
  Salut {prenom} !
</p>
```

À retenir : entre `{ }` on met **une expression** JavaScript (une variable, un calcul, un appel de fonction), pas un `if` ni un `for`.

### 1.2 Composant

**En une phrase :** une fonction qui **commence par une majuscule** et qui renvoie du JSX.

**Comparaison PHP :** comme un `include "header.php"`, mais qu'on peut réutiliser avec des paramètres différents.

`src/App.jsx:22-27` (fonction `Accueil`)
```jsx
function Accueil() {
  const { user, loading } = useAuth();

  if (loading) return <Spinner />;
  return user ? <Dashboard /> : <Home />;
}
```

Pourquoi la majuscule ? `<accueil />` serait compris comme une balise HTML inconnue. `<Accueil />` = mon composant.

### 1.3 Props

**En une phrase :** les paramètres qu'un parent donne à un composant enfant, écrits comme des attributs HTML.

**Comparaison PHP :** comme les arguments d'une fonction : `afficherCarte($trip)`.

Le parent envoie, `src/pages/Dashboard.jsx:187` :
```jsx
<TripCard key={trip.id} trip={trip} />
```
L'enfant reçoit, `src/components/TripCard.jsx` (fonction `TripCard`, ~ligne 28) :
```jsx
export default function TripCard({ trip }) {
  const steps = trip.steps || [];
```

Les props vont **toujours du parent vers l'enfant**. L'enfant ne les modifie pas. S'il veut prévenir le parent, le parent lui donne une **fonction** en prop (ex : `onDelete`, `onChange`).

### 1.4 children

**En une phrase :** ce qu'on met **entre** la balise ouvrante et fermante d'un composant arrive dans la prop spéciale `children`.

`src/App.jsx:78` :
```jsx
<Route path="/trips/new" element={<RequireAuth><NewTrip /></RequireAuth>} />
```
`src/components/RequireAuth.jsx` (fonction `RequireAuth`, ~lignes 7-19) :
```jsx
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  return children;   // ici children = <NewTrip />
}
```

**Comparaison PHP :** comme `if (!isset($_SESSION['user'])) header("Location: login.php");` en haut d'une page, mais écrit une seule fois et réutilisé.

### 1.5 useState

**En une phrase :** une variable que React **surveille** : quand on la change avec sa fonction `set...`, React redessine le composant.

**Comparaison PHP :** en PHP, pour changer l'affichage il faut recharger la page. Ici, `setTri("nom")` suffit : le tri change à l'écran tout de suite, sans rechargement.

`src/pages/Dashboard.jsx:44` et `:154-156` :
```jsx
const [tri, setTri] = useState("date");   // valeur de départ = "date"
...
<select
  value={tri}
  onChange={(e) => setTri(e.target.value)}
```

Ce qui se passe quand je choisis « Trier par nom » :
1. `onChange` appelle `setTri("nom")` ;
2. React relance la fonction `Dashboard()` en entier ;
3. cette fois `tri` vaut `"nom"`, donc `trierVoyages(..., "nom")` trie par nom ;
4. React met à jour **seulement** ce qui a changé dans la page.

Une variable normale (`let tri = "date"`) ne marcherait pas : React ne saurait pas qu'il doit redessiner, et elle serait remise à `"date"` à chaque appel de la fonction.

### 1.6 useEffect

**En une phrase :** du code lancé **après** l'affichage, pour parler avec l'extérieur (Supabase, une API, Leaflet...).

Le tableau à la fin (les **dépendances**) dit **quand** le relancer :

| Tableau | Quand l'effet tourne | Exemple dans mon code |
|---|---|---|
| `[]` | une seule fois, à l'arrivée | charger les voyages, `Dashboard.jsx:48-67` |
| `[id]` | à l'arrivée + chaque fois que `id` change | charger un voyage, `TripDetail.jsx` (effet avec `fetchTrip`) |
| `[trip?.destination]` | quand la destination change | géocoder avec Nominatim, `TripDetail.jsx` (effet avec `geocodeDestination`) |
| pas de tableau | après **chaque** affichage | à éviter (voir exercice 3) |

`src/pages/TripDetail.jsx` (2e `useEffect`, ~lignes 126-135) :
```jsx
useEffect(() => {
  if (!trip?.destination) return; // rien à géocoder
  geocodeDestination(trip.destination)
    .then((resultat) => {
      if (resultat) setCentreDestination([resultat.lat, resultat.lon]);
```

Le **cleanup** : la fonction renvoyée par l'effet est appelée quand le composant disparaît. Exemple : `src/context/AuthContext.jsx` (fin du `useEffect`) arrête d'écouter Supabase :
```jsx
return () => listener.subscription.unsubscribe();
```

### 1.7 Context

**En une phrase :** une « boîte » partagée que **tous** les composants peuvent lire, sans passer la donnée de parent en enfant à chaque niveau.

**Comparaison PHP :** ça ressemble à `$_SESSION` : on y lit « qui est connecté » depuis n'importe quelle page.

Les 3 morceaux :

| Fichier | Rôle |
|---|---|
| `src/context/authContext.js:4` | crée la boîte vide : `createContext(null)` |
| `src/context/AuthContext.jsx` (`AuthProvider`) | remplit la boîte avec `{ user, loading }` |
| `src/hooks/useAuth.js` (`useAuth`) | raccourci pour lire la boîte |

`src/context/AuthContext.jsx` (le `return` de `AuthProvider`) :
```jsx
<AuthContext.Provider value={{ user, loading }}>
  {children}
</AuthContext.Provider>
```
Et `main.jsx:19-21` met `<AuthProvider>` autour de `<App />` : donc toute l'appli est « dans la boîte ».

N'importe où ensuite : `const { user } = useAuth();` (ex : `Dashboard.jsx:39`, `Navbar.jsx`).

### 1.8 .map + key

**En une phrase :** `.map` transforme un tableau de données en tableau de composants. `key` donne un identifiant unique à chacun.

**Comparaison PHP :** c'est le `foreach ($trips as $trip) { echo "..."; }`.

`src/pages/Dashboard.jsx:186-188` :
```jsx
{aVenir.map((trip) => (
  <TripCard key={trip.id} trip={trip} />
))}
```

Pourquoi `key` ? Quand la liste change (tri, recherche, suppression), React compare l'ancienne et la nouvelle liste. Avec la `key`, il sait **quelle carte est laquelle** : il déplace la bonne au lieu de tout refaire. On prend l'`id` de la base, pas l'index (l'index change quand on trie).

### 1.9 Rendu conditionnel : `&&` et `? :`

**En une phrase :** afficher un bout de page **seulement si** une condition est vraie.

**Comparaison PHP :** `<?php if ($error): ?> ... <?php endif; ?>`.

`&&` = « si vrai, affiche ça, sinon rien ». `src/pages/Login.jsx` (dans le `return`, ~ligne 52) :
```jsx
{error && (
  <p className="bg-red-500/10 ...">
    {error}
  </p>
)}
```

`? :` = « si vrai ça, sinon ça ». `src/pages/Login.jsx` (le bouton, ~ligne 87) :
```jsx
{envoi ? "Connexion..." : "Se connecter"}
```

Autre exemple : `App.jsx:26` → `return user ? <Dashboard /> : <Home />;`

### 1.10 async / await

**En une phrase :** une requête sur Internet prend du temps. `await` dit « attends la réponse avant de passer à la ligne suivante ». Une fonction qui utilise `await` doit être marquée `async`.

**Comparaison PHP :** en PHP, `mysqli_query()` bloque tout le script jusqu'à la réponse. En JavaScript, le navigateur ne doit jamais se bloquer (sinon la page gèle), donc on attend « proprement » avec `await`.

`src/pages/Login.jsx` (fonction `handleSubmit`, ~lignes 20-34) :
```jsx
async function handleSubmit(e) {
  e.preventDefault(); // sinon le formulaire recharge la page
  ...
  const { error } = await supabase.auth.signInWithPassword({ email, password });
```

Deux façons d'écrire la même chose dans mon code :
- `await` : `Dashboard.jsx` (`fetchTrips`)
- `.then(...)` : `TripDetail.jsx` (`geocodeDestination(...).then(...)`)

### Bonus : les petits signes JavaScript qu'on voit partout

| Signe | Veut dire | Exemple dans mon code |
|---|---|---|
| `{ ...objet, cle: valeur }` | copie l'objet et remplace une clé | `setNewStep({ ...ETAPE_VIDE, jour: jourActif })` (TripDetail, `ajouterAuJour`) |
| `[...tableau]` | copie le tableau | `const copie = [...liste]` (Dashboard, `trierVoyages`) |
| `a?.b` | lit `b` seulement si `a` existe (sinon `undefined`, pas d'erreur) | `user?.email` (Dashboard:88) |
| `a ?? b` | `a`, ou `b` si `a` est `null`/`undefined` | `session?.user ?? null` (AuthContext) |
| `a \|\| b` | `a`, ou `b` si `a` est « faux » (`0`, `""`, `null`...) | `trip.voyageurs \|\| 1` |
| `const { user } = useAuth()` | « déstructuration » : sort `user` de l'objet | partout |
| `` `Voyage à ${ville}` `` | texte avec variable dedans | NewTrip, `handleSubmit` |

---

## 2. Le plan de l'appli

### 2.1 Qui contient qui

```
index.html  (div#root vide + script de thème)
└── main.jsx
    └── StrictMode
        └── BrowserRouter            (permet les URLs / Link / useParams)
            └── AuthProvider         (qui est connecté ?)
                └── App
                    ├── Navbar ── Logo, ThemeToggle
                    ├── <main> ── Suspense ── Routes
                    │   ├── "/"               → Accueil
                    │   │      ├── connecté   → Dashboard
                    │   │      │                ├── ProchainVoyage ── ImageFondu
                    │   │      │                ├── Stat (x3, défini dans Dashboard.jsx)
                    │   │      │                ├── DashboardMap (lazy) ── FondCarte
                    │   │      │                └── TripCard (x N) ── ImageFondu, BudgetBar
                    │   │      └── pas connecté → Home
                    │   │                       ├── HeroPhotos ── ImageFondu
                    │   │                       ├── SearchBar ── TripSearchBar
                    │   │                       └── AppPreview
                    │   ├── "/trips/new"      → RequireAuth → NewTrip
                    │   │                       ├── TripSearchBar ── DestinationInput, VoyageursInput
                    │   │                       └── TuileDestination (x6) ── ImageFondu
                    │   ├── "/trips/:id"      → RequireAuth → PageVoyage → TripDetail
                    │   │                       ├── CouvertureVoyage ── ImageFondu
                    │   │                       ├── BudgetBar
                    │   │                       ├── TripMap ── FondCarte (+ Marker, CircleMarker, Polyline, Popup)
                    │   │                       ├── onglet Planning : StepItem (x N), StepForm ── DestinationInput
                    │   │                       ├── onglet Explorer : ExplorePanel
                    │   │                       └── onglet Budget   : BudgetPanel ── BudgetBar
                    │   ├── "/trips/:id/edit" → RequireAuth → EditTrip
                    │   │                       ├── CouvertureVoyage
                    │   │                       └── TripForm ── DestinationInput, VoyageursInput
                    │   ├── "/login"          → Login  ── AuthVisuel
                    │   ├── "/signup"         → Signup ── AuthVisuel
                    │   └── "*"               → PageIntrouvable
                    └── Footer ── Logo
```

À dire au prof : **Navbar et Footer restent toujours affichés**. Seul le milieu change selon l'URL. C'est ça une SPA (Single Page Application) : une seule page HTML, le contenu change sans rechargement.

### 2.2 Chaque fichier en une ligne

**Racine de `src/`**

| Fichier | Rôle |
|---|---|
| `main.jsx` | point d'entrée : branche React sur `#root`, met BrowserRouter et AuthProvider autour de App |
| `App.jsx` | squelette (Navbar / page / Footer) + la liste des routes ; pages en `lazy()` |
| `index.css` | Tailwind + classes perso (`.card`, `.btn-primary`, `.input`...) + thème clair (inversion de `slate`) |

**`pages/` : un fichier = un écran**

| Fichier | Rôle |
|---|---|
| `Home.jsx` | accueil public (pas connecté) : titre, photos, barre de création, aperçu |
| `Dashboard.jsx` | « Mes voyages » : charge les voyages, stats, carte, recherche, tri, cartes de voyage |
| `TripDetail.jsx` | page d'un voyage : en-tête, carte, onglets Planning / Explorer / Budget, ajout/édition d'étapes, dupliquer, supprimer |
| `NewTrip.jsx` | créer un voyage (destination, dates, voyageurs) → `insert` dans `trips` |
| `EditTrip.jsx` | modifier un voyage → charge puis `update` |
| `Login.jsx` | connexion (`signInWithPassword`) |
| `Signup.jsx` | inscription (`signUp`) + vérif des 2 mots de passe |

**`components/` : morceaux réutilisables**

| Fichier | Rôle |
|---|---|
| `Navbar.jsx` | barre du haut, liens selon connecté ou non, déconnexion, menu burger mobile |
| `Footer.jsx` | pied de page |
| `Logo.jsx` | logo en SVG (`LogoIcone` + `Logo`) |
| `ThemeToggle.jsx` | bouton soleil/lune (utilise `useTheme`) |
| `RequireAuth.jsx` | garde : pas connecté → redirige vers `/login` |
| `Spinner.jsx` | petit « Chargement... » |
| `TripCard.jsx` | une carte de voyage du dashboard (photo, dates, nb d'étapes, budget) |
| `ProchainVoyage.jsx` | grand bandeau « prochain voyage » du dashboard |
| `DashboardMap.jsx` | carte de toutes les étapes de tous les voyages |
| `TripMap.jsx` | carte d'un voyage : épingles numérotées du jour, ronds des autres jours, trajet, suggestions, clic |
| `FondCarte.jsx` | le fond de carte OpenFreeMap (MapLibre), clair ou sombre |
| `StepItem.jsx` | une étape dans la liste du planning (+ boutons Modifier / Supprimer, trajet vers la suivante) |
| `StepForm.jsx` | formulaire ajouter/modifier une étape (le state est dans TripDetail) |
| `ExplorePanel.jsx` | onglet Explorer : recherche, filtres par catégorie, cartes de lieux |
| `BudgetBar.jsx` | barre de budget (vert / ambre / rouge) |
| `BudgetPanel.jsx` | onglet Budget : chiffres clés, dépenses par jour, top 5 |
| `TripForm.jsx` | formulaire de modification d'un voyage (EditTrip) |
| `TripSearchBar.jsx` | grande barre destination + dates + voyageurs (accueil et NewTrip) |
| `DestinationInput.jsx` | champ texte avec suggestions sous le champ (Photon), attente 300 ms |
| `VoyageursInput.jsx` | compteur − / + pour le nombre de voyageurs |
| `CouvertureVoyage.jsx` | grande photo en haut d'un voyage |
| `ImageFondu.jsx` | image qui apparaît en fondu une fois chargée |
| `AuthVisuel.jsx` | photo à gauche des pages connexion / inscription |
| `home/HeroPhotos.jsx` | photos de destinations sur l'accueil |
| `home/SearchBar.jsx` | barre de l'accueil : envoie vers `/trips/new?destination=...` (ou `/signup`) |
| `home/AppPreview.jsx` | fausse capture de l'appli dessinée en SVG |

**`context/` et `hooks/`**

| Fichier | Rôle |
|---|---|
| `context/authContext.js` | crée la boîte `AuthContext` (vide) |
| `context/AuthContext.jsx` | `AuthProvider` : remplit la boîte avec `user` et `loading`, écoute Supabase |
| `hooks/useAuth.js` | `useAuth()` = raccourci de `useContext(AuthContext)` |
| `hooks/useLieux.js` | lieux Wikipédia + loisirs Wikidata autour d'un point, chargés seulement si l'onglet est ouvert |
| `hooks/usePhotoDestination.js` | photo Wikipédia d'une ville, à la bonne taille |
| `hooks/useTheme.js` | lit/change le thème (classe `light` sur `<html>`) |

Un **hook perso** (`useAuth`, `useLieux`...) = une fonction qui commence par `use` et qui utilise d'autres hooks (`useState`, `useEffect`). Ça permet de ranger de la logique hors des composants.

**`lib/` : du JavaScript pur (pas de JSX)**

| Fichier | Rôle |
|---|---|
| `supabaseClient.js` | crée **une** connexion Supabase avec l'URL et la clé de `.env.local` |
| `cache.js` | `avecCache()` : garde les réponses des APIs (mémoire + localStorage) |
| `nominatim.js` | `geocodeDestination()` : « Rome, Italie » → `{ lat, lon }` |
| `photon.js` | suggestions de villes et de lieux pendant la frappe |
| `wikipedia.js` | lieux à visiter autour d'un point + photo d'une ville |
| `wikidata.js` | loisirs (zoos, stades, théâtres...) via une requête SPARQL |
| `erreurs.js` | traduit en français les messages d'erreur de Supabase |
| `dates.js` | formats de date, liste des jours, compte à rebours, tri par heure |
| `distance.js` | distance à vol d'oiseau (haversine) + temps de trajet estimé |
| `format.js` | `formatCHF()` et `formatHeure()` |
| `couleurs.js` | une couleur par jour (carte + liste + barre des jours) |
| `leafletIcons.js` | répare les icônes par défaut de Leaflet cassées par Vite |

Hors de `src/` : `index.html` (page vide + script du thème), `vercel.json` (renvoie toutes les URLs vers `index.html`, sinon `/trips/42` ferait une erreur 404 en ligne), `supabase/demo-rome.sql` (voyage de démo).

---

## 3. Les données

### 3.1 Les deux tables

(colonnes lues dans mon code et dans `supabase/demo-rome.sql`)

**`trips`** = un voyage

| Colonne | Contenu |
|---|---|
| `id` | numéro unique (généré par Supabase) |
| `user_id` | à qui est le voyage (l'id du compte Supabase) |
| `titre` | « Week-end à Rome » |
| `destination` | « Rome, Italie » |
| `date_debut`, `date_fin` | dates au format `AAAA-MM-JJ` |
| `budget_total` | budget en CHF |
| `voyageurs` | nombre de personnes |

**`steps`** = une étape d'un voyage

| Colonne | Contenu |
|---|---|
| `id` | numéro unique |
| `trip_id` | **le voyage auquel elle appartient** (clé étrangère vers `trips.id`) |
| `jour` | la date de l'étape |
| `heure` | `09:30:00` ou `null` |
| `titre`, `notes` | textes |
| `cout` | prix en CHF |
| `latitude`, `longitude` | position sur la carte, ou `null` si pas placée |

Le lien : **un voyage a plusieurs étapes** (relation 1 → N). Chaque étape a un `trip_id`.

**`on delete cascade`** : quand je supprime un voyage, Postgres supprime **tout seul** ses étapes. C'est pour ça que `handleDelete` (TripDetail) ne fait qu'un seul `delete` sur `trips`.

Les colonnes sont en `snake_case` (`date_debut`) parce que c'est la convention SQL.

### 3.2 La RLS en 3 phrases

1. RLS = *Row Level Security* : des règles écrites **dans la base** qui filtrent les lignes selon qui fait la requête.
2. Pour `trips`, la règle dit « tu ne vois / modifies que les lignes où `user_id` = ton id » ; pour `steps`, elle vérifie (avec un `exists`) que le voyage de l'étape est à toi.
3. Comme le filtre est **côté serveur**, même quelqu'un qui modifie le JavaScript dans son navigateur ne peut pas lire les voyages des autres : c'est pour ça que la clé Supabase peut être publique.

Comparaison PHP : en PHP j'aurais écrit `WHERE user_id = $_SESSION['id']` dans chaque requête. Ici la base l'ajoute **toute seule** à chaque requête. C'est pour ça que `Dashboard.jsx` fait un `select` sans aucun filtre sur l'utilisateur.

### 3.3 Les requêtes Supabase de l'appli

| Action | Code | Où |
|---|---|---|
| Lire mes voyages + un bout de leurs étapes | `.from("trips").select("*, steps(cout, latitude, longitude)").order("date_debut")` | `Dashboard.jsx`, `fetchTrips` |
| Lire un voyage + toutes ses étapes | `.from("trips").select("*, steps(*)").eq("id", id).single()` | `TripDetail.jsx`, `fetchTrip` et `refreshTrip` |
| Lire un voyage seul | `.select("*").eq("id", id).single()` | `EditTrip.jsx`, `fetchTrip` |
| Créer un voyage | `.from("trips").insert({...}).select().single()` | `NewTrip.jsx`, `handleSubmit` ; `TripDetail.jsx`, `handleDupliquer` |
| Modifier un voyage | `.from("trips").update({...}).eq("id", id)` | `EditTrip.jsx`, `handleSubmit` |
| Supprimer un voyage | `.from("trips").delete().eq("id", id)` | `TripDetail.jsx`, `handleDelete` |
| Créer une étape | `.from("steps").insert({ ...donnees, trip_id: id })` | `TripDetail.jsx`, `handleSubmitStep` |
| Copier des étapes | `.from("steps").insert(etapes)` (un tableau) | `TripDetail.jsx`, `handleDupliquer` |
| Modifier une étape | `.from("steps").update(donnees).eq("id", idEnEdition)` | `TripDetail.jsx`, `handleSubmitStep` |
| Supprimer une étape | `.from("steps").delete().eq("id", stepId)` | `TripDetail.jsx`, `handleDeleteStep` |
| Connexion / inscription / déconnexion | `supabase.auth.signInWithPassword` / `signUp` / `signOut` | `Login.jsx`, `Signup.jsx`, `Navbar.jsx` |

Mots à savoir expliquer :
- `steps(*)` dans le `select` = « donne-moi aussi les étapes liées » (une **jointure**, grâce à `trip_id`). Résultat : `trip.steps` est un tableau. Une seule requête au lieu de deux.
- `.eq("id", id)` = `WHERE id = ...`
- `.single()` = « j'attends **une** ligne, donne-moi un objet et pas un tableau ».
- `.select()` après `insert` = « renvoie-moi la ligne créée » (pour connaître son `id` et ouvrir la page).
- Chaque requête renvoie `{ data, error }` : on teste toujours `error`.

---

## 4. 5 parcours à savoir raconter

Je dois pouvoir raconter chaque parcours **fichier par fichier**, comme un trajet.

### (a) Se connecter

1. **`Login.jsx`** : je tape mon e-mail. Chaque touche → `onChange` → `setEmail(...)`. Le champ est « contrôlé » : il affiche toujours la valeur de `email`.
2. Je clique « Se connecter » → `<form onSubmit={handleSubmit}>` → `handleSubmit(e)`.
3. `e.preventDefault()` : pas de rechargement (en PHP, le formulaire partirait vers le serveur).
4. `setEnvoi(true)` → le bouton affiche « Connexion... » et se désactive.
5. `await supabase.auth.signInWithPassword({ email, password })` → requête vers Supabase.
6. Erreur ? → `setError(traduireErreur(error.message))` (**`lib/erreurs.js`** traduit « Invalid login credentials » en français) → le bloc rouge s'affiche grâce à `{error && ...}`.
7. OK ? → Supabase garde la session dans le navigateur, puis **`AuthContext.jsx`** : `onAuthStateChange` est appelé → `setUser(session.user)`.
8. Tous les composants qui utilisent `useAuth()` se redessinent : la **Navbar** affiche mon e-mail et « Déconnexion ».
9. `navigate("/")` → **`App.jsx`** → `Accueil` voit `user` → affiche **`Dashboard`**.

Bonus : si je recharge la page, `getSession()` dans `AuthContext.jsx` retrouve la session. Pendant ce temps `loading = true`, donc `RequireAuth` affiche un Spinner au lieu de me renvoyer à `/login`.

### (b) Afficher « Mes voyages »

1. **`App.jsx`** : URL `/` → `Accueil` → `user` existe → `<Dashboard />`.
2. **`Dashboard.jsx`** : premier affichage avec `loading = true` → `return <Spinner texte="Chargement des voyages..." />`.
3. Après cet affichage, le `useEffect(..., [])` lance `fetchTrips()`.
4. Requête : `select("*, steps(cout, latitude, longitude)")` trié par `date_debut`. La **RLS** ne renvoie que **mes** voyages.
5. `setTrips(data)` puis `setLoading(false)` → React relance `Dashboard()`.
6. Cette fois `loading` est faux, on calcule (sans requête) :
   - `tripsFiltres` = `.filter` selon la recherche ;
   - `aVenir` / `passes` selon `date_fin` comparée à aujourd'hui ;
   - `totalJours`, `totalBudget` avec `.reduce` ;
   - `prochain` avec `.find`.
7. Affichage : `ProchainVoyage`, 3 `Stat`, `DashboardMap` (seulement si une étape a une position), puis `.map` → une **`TripCard`** par voyage.
8. Chaque **`TripCard`** : calcule sa dépense avec `.reduce` sur `trip.steps`, demande sa photo avec `usePhotoDestination` (Wikipédia + cache), affiche `BudgetBar`.
9. Je tape « ro » dans la recherche → `setRecherche` → la fonction `Dashboard()` est relancée → nouveau `filter`. **Pas de nouvelle requête** : le `useEffect` a `[]`, il ne se relance pas.

### (c) Créer un voyage

1. Bouton « Nouveau voyage » = `<Link to="/trips/new">` → **`App.jsx`** → `RequireAuth` → **`NewTrip.jsx`** (téléchargé à ce moment-là, car `lazy`).
2. **`TripSearchBar.jsx`** : je tape « Rom » dans **`DestinationInput.jsx`** → après 300 ms sans frappe, appel à **Photon** (`lib/photon.js`, `suggererDestinations`) → liste « Rome, Italie »...
3. Je choisis, je mets les dates, le nombre de voyageurs (**`VoyageursInput.jsx`**).
4. « Créer » → `handleSubmit` de `TripSearchBar` vérifie : destination non vide, dates présentes, fin ≥ début. Si OK → appelle `onSubmit(...)`, la **prop** donnée par NewTrip.
5. **`NewTrip.jsx`**, `handleSubmit` : `insert` dans `trips` avec `titre: "Voyage à Rome"`, `budget_total: 0`, `user_id: user.id`, puis `.select().single()` pour récupérer la ligne créée.
6. `navigate(`/trips/${data.id}`)` → la page du nouveau voyage s'ouvre.

Variante : depuis l'accueil (pas connecté), **`home/SearchBar.jsx`** met les valeurs dans l'URL (`/trips/new?destination=Rome&debut=...`) et `NewTrip` les relit avec `useSearchParams()`.

### (d) Ajouter une étape et voir carte + budget se mettre à jour

**Idée clé :** l'état du formulaire (`newStep`) est dans **TripDetail** (le parent), pas dans StepForm. Pourquoi ? Parce que **trois** endroits doivent pouvoir le remplir : le formulaire, le clic sur la carte et le bouton « Ajouter » d'Explorer. On dit qu'on a « remonté le state » dans le parent commun.

```
              TripDetail (newStep, setNewStep)
             /            |                 \
   StepForm          TripMap            ExplorePanel
 onChange=setNewStep   onMapClick=handleMapClick   onAjouter=ajouterDepuisExplorer
```

Par le formulaire :
1. **`StepForm.jsx`** : je tape le titre → `onChange({ ...step, titre: texte })` → c'est `setNewStep` de TripDetail.
2. Si la destination a des coordonnées, le titre est un `DestinationInput` qui propose des lieux (**Photon** `suggererLieuxProches` + les lieux populaires Wikipédia). Si je choisis un lieu, `choisirLieu` remplit titre + latitude + longitude d'un coup.

Par la carte :
1. **`TripMap.jsx`**, composant `ClicCarte` : `useMapEvents({ click(e) {...} })` → appelle `onMapClick({ lat, lon })`.
2. **`TripDetail.jsx`**, `handleMapClick` : `setNewStep((avant) => ({ ...avant, latitude: lat, longitude: lon }))`.
3. TripDetail se redessine : `pointChoisi` est recalculé → TripMap affiche un **rond qui pulse** à cet endroit. StepForm affiche « Position : 41.89, 12.49 ».

L'envoi :
1. « Ajouter l'étape » → **`TripDetail.jsx`**, `handleSubmitStep`.
2. Nettoyage des données : `heure` vide → `null`, `cout` → `Number(...)`, latitude vide → `null` (pas 0, voir partie 6).
3. `idEnEdition` est `null` → `insert({ ...donnees, trip_id: id })`. (Sinon `update`.)
4. `await refreshTrip()` → relit le voyage **avec** `steps(*)` → `setTrip(data)`.
5. **Tout se met à jour tout seul**, car tout est calculé à partir de `trip` à chaque affichage :
   - liste : `etapesDuJour` (`filter` + `sort(trierParHeure)`) → nouveaux **`StepItem`** ;
   - carte : `<TripMap steps={trip.steps} ...>` → nouvelle épingle numérotée + trajet du jour (`Polyline`) ;
   - budget : `totalDepense = trip.steps.reduce(...)` → **`BudgetBar`** dans l'en-tête ; onglet Budget → **`BudgetPanel`** ;
   - temps de trajet entre étapes : `distanceKm` + `trajetEstime` (`lib/distance.js`).
6. `setNewStep(ETAPE_VIDE)` vide le formulaire.

À dire au prof : « je ne mets jamais à jour la carte ou le budget à la main. Je change la donnée (`trip`), et React recalcule tout ce qui en dépend. »

### (e) L'onglet Explorer

1. Avant même d'ouvrir l'onglet : **`TripDetail.jsx`** géocode la destination avec **Nominatim** → `centreDestination = [41.89, 12.49]`.
2. Je clique « Explorer » → `setOnglet("explorer")`.
3. TripDetail appelle `useLieux(centreDestination, onglet === "explorer", motCle)`. Le 2e argument (`actif`) devient `true`.
4. **`hooks/useLieux.js`**, 1er `useEffect` : `chercherLieux(lat, lon, mot)` (**`lib/wikipedia.js`**) :
   - passe par `avecCache("wiki:lat,lon,mot", ...)` → déjà demandé ? réponse immédiate ;
   - sinon `chercherLieuxFrEn` : Wikipédia **français et anglais en même temps** (`Promise.allSettled`) avec `nearcoord:10km,lat,lon` ;
   - sans mot-clé, 8 recherches en plus par catégorie (`intitle:museum`, `intitle:parc`...) ;
   - filtres (regex) pour garder les vrais lieux et virer les « clubs », « batailles »... ; suppression des doublons à ~150 m (`ajouterSansDoublon`).
5. **`useLieux.js`**, 2e `useEffect` (seulement sans mot-clé) : `chercherLoisirs` (**`lib/wikidata.js`**, SPARQL). Plus lent : les lieux Wikipédia s'affichent **d'abord**, les loisirs s'ajoutent après.
6. `useMemo` fusionne les deux listes → `lieux` revient dans TripDetail.
7. **`ExplorePanel.jsx`** affiche : compteurs par catégorie, pilules de filtre (`useState("tous")`), une carte par lieu.
8. En même temps, `TripMap` reçoit `suggestions={lieux}` → des **ronds violets** sur la carte. Survol d'une carte → `onSurvol` → `suggestionSurvolee` → le rond grossit.
9. Je tape « musée » + « Chercher » → `onRecherche(texte)` = `setMotCle` → nouvelle clé de cache → nouvelle recherche.
10. « Ajouter » → `ajouterDepuisExplorer(lieu)` : remplit `newStep` (titre, notes, position), revient sur l'onglet Planning, et descend jusqu'au formulaire (`formRef` + `scrollIntoView`). → on est dans le parcours (d).

Astuce : TripDetail appelle aussi `useLieux(centreDestination, onglet === "planning")` pour les lieux populaires du formulaire. Même centre + pas de mot-clé = **même clé de cache** → pas de requête en double.

---

## 5. Les APIs externes

Toutes sont **gratuites, sans clé**, et appelées directement depuis le navigateur avec `fetch`.

| API | Sert à | Fichier | Pourquoi celle-là |
|---|---|---|---|
| **Nominatim** (OpenStreetMap) | transformer « Rome, Italie » en coordonnées (géocodage) | `lib/nominatim.js` | gratuit, sans clé ; 1 seul résultat suffit pour centrer la carte |
| **Photon** (komoot) | suggestions **pendant la frappe** (villes ; lieux autour de la destination) | `lib/photon.js` | aussi basé sur OpenStreetMap, mais fait pour l'autocomplétion, rapide, noms en français (`lang=fr`) |
| **Wikipédia** | lieux à visiter autour d'un point + photo d'une ville | `lib/wikipedia.js` | gratuit, autorise les appels du navigateur (`origin=*`) ; remplace **Overpass** qui plantait trop (406, 502, timeouts) |
| **Wikidata** | loisirs : zoos, stades, théâtres, parcs d'attractions | `lib/wikidata.js` | Wikipédia en trouvait très peu (à Rome : Loisirs passe de 2 à 23) |

Le fond de carte n'est pas une « API » au même sens, mais : **OpenFreeMap** + MapLibre (`FondCarte.jsx`), gratuit, sans clé (CARTO demandait une clé, Google Maps une carte de crédit).

Détails utiles à l'oral :
- **Photon** : on attend **300 ms** sans frappe avant d'appeler (`setTimeout` dans `DestinationInput.jsx`), et on **annule** la requête précédente avec `AbortController`. Taper « Rome » = 1 requête, pas 4.
- **Wikipédia** : je me présente avec l'en-tête `Api-User-Agent` (`ENTETES` dans `wikipedia.js`), sinon on se fait bloquer plus vite (erreur 429 = trop de requêtes).
- **Wikidata** : on lui parle en **SPARQL** (un langage de requête, un peu comme SQL). Il est lent (4 à 30 s), donc : abandon après 30 s (`AbortSignal.timeout(30000)`) et on n'attend pas après lui.
- **Pièges d'ordre** : Photon (GeoJSON) et Wikidata donnent les coordonnées en `[longitude, latitude]`, Leaflet veut `[latitude, longitude]`. Il faut inverser (voir `photon.js`, `lat: f.geometry.coordinates[1]`).

### Le cache : `lib/cache.js`

**Le problème :** sans cache, chaque changement d'onglet, chaque retour sur un voyage relance les mêmes requêtes. C'est lent et ces services gratuits demandent de ne pas les « spammer ».

**La solution :** `avecCache(cle, charger, persistant)`.

```js
export async function avecCache(cle, charger, persistant = false) {
  if (memoire.has(cle)) return memoire.get(cle);   // 1. déjà en mémoire ?
  ...                                              // 2. dans le localStorage ?
  const promesse = charger().then(...);            // 3. sinon on fait la requête
  memoire.set(cle, promesse);
```

Les 3 étages :
1. **Mémoire** (`new Map()`) : rapide, mais vidé quand je recharge la page.
2. **localStorage** (si `persistant = true`) : survit au rechargement. Utilisé pour ce qui ne bouge pas : coordonnées des villes (`geo:`), photos (`photo2:`), loisirs Wikidata (`loisirs:`).
3. **La requête**, en dernier recours.

Deux astuces :
- on garde la **promesse** tout de suite, pas seulement la réponse : si le bandeau et la carte de voyage demandent la photo de Rome **en même temps**, une seule requête part ;
- si la requête échoue, `promesse.catch(() => memoire.delete(cle))` l'oublie : on réessaiera la prochaine fois (on ne garde pas une erreur).

Comparaison PHP : c'est comme stocker un résultat dans `$_SESSION` pour ne pas refaire la même requête à chaque page.

---

## 6. Pièges et choix techniques

### Pourquoi `key={id}` sur TripDetail ? (`App.jsx`, fonction `PageVoyage`)
```jsx
function PageVoyage() {
  const { id } = useParams();
  return <TripDetail key={id} />;
}
```
- Quand je passe de `/trips/1` à `/trips/2` (ex : après « Dupliquer »), c'est **la même route**. Sans `key`, React **garde** le même composant et ses states (onglet ouvert, formulaire rempli, jour choisi de l'ancien voyage).
- Avec `key={id}`, un nouvel id = un **nouveau** composant : tous les `useState` repartent de zéro.
- Même idée dans `NewTrip.jsx` : `key={cle}` sur `TripSearchBar` pour la recréer quand je clique une tuile de destination.

### Pourquoi `lazy()` ? (`App.jsx:15-19`)
- Sans ça, tout le code (Leaflet, MapLibre...) est dans un seul gros fichier téléchargé dès l'accueil.
- `lazy(() => import("./pages/TripDetail"))` = ce fichier n'est téléchargé **que quand on va sur la page**. `<Suspense fallback={<Spinner />}>` affiche le Spinner pendant le téléchargement.
- Résultat mesuré (journal) : fichier principal de **512 kB → ~50 kB**.

### Pourquoi le script de thème dans `index.html` (lignes 18-34) ?
- React démarre **après** le chargement de la page. Si c'était React qui posait le thème clair, on verrait d'abord la page en sombre une fraction de seconde (un « flash »).
- Le petit script lit `localStorage.getItem("theme")` (ou la préférence du système) et pose la classe `light` sur `<html>` **avant** que la page s'affiche.
- Ensuite `useTheme.js` lit juste cette classe. Et le mode clair marche en **inversant l'échelle `slate`** dans `index.css` (`:root.light`) au lieu d'ajouter des `dark:` partout.

### Pourquoi `null` et pas `0` pour les coordonnées ? (`TripDetail.jsx`, `handleSubmitStep`)
```js
// vide -> null plutôt que 0 : (0,0) est un vrai point sur Terre (dans l'Atlantique)
latitude: newStep.latitude !== "" ? Number(newStep.latitude) : null,
```
- `0, 0` est un vrai endroit (au large de l'Afrique, dans l'océan). Une étape sans position apparaîtrait là-bas, et la carte zoomerait pour l'inclure.
- `null` veut dire « pas de position ». Le code teste `step.latitude != null` (TripMap, StepItem).
- Même raisonnement : `heure: newStep.heure || null`, car `""` n'est pas une heure valide pour Postgres.

### Pourquoi `useCallback` dans StepForm ? (`StepForm.jsx`, `chercherLieux`)
```jsx
const chercherLieux = useCallback(
  (texte, signal) => suggererLieuxProches(texte, centre, signal),
  [centre]
);
```
- À chaque affichage, une fonction écrite dans un composant est **recréée** (nouvel objet, même si le code est identique).
- `chercherLieux` est passée en prop à `DestinationInput`, qui l'a dans les dépendances de son `useEffect`. Nouvelle fonction à chaque affichage = l'effet se relance à chaque affichage → **boucle** (piège réel du journal).
- `useCallback` garde **la même** fonction tant que `centre` ne change pas.
- Même idée avec `useMemo` dans `useLieux.js` (garde le même tableau `lieux`) et dans StepForm (`populaires`).

### Les étapes « hors dates » (`TripDetail.jsx`, `etapesHorsDates`)
- Si je raccourcis le voyage dans « Modifier » (ex : 4 jours → 2), les étapes du jour 3 et 4 existent toujours en base.
- Sans rien faire, elles **disparaîtraient** du planning (aucun bouton de jour pour elles) mais **compteraient encore** dans le budget. Bug invisible.
- Solution : `trip.steps.filter((s) => !jours.includes(s.jour))` → un encadré orange « X étapes en dehors des dates » avec Modifier / Supprimer. Dans `commencerEdition`, leur jour est vidé pour les replacer sur le jour affiché.

### Autres pièges réels (voir `docs/JournalDeBord.md`)

| Piège | Explication simple |
|---|---|
| `return` avant un `useState` | React reconnaît les hooks **par leur ordre**. Ils doivent tous être en haut, avant le premier `return`. C'est pour ça que dans `TripDetail` les `useLieux` sont appelés tout en haut. |
| `permission denied for table trips` | ce n'était pas la RLS : il manquait les **GRANT** (le rôle n'avait aucun droit sur la table). |
| composant en minuscule (`login`) | React le prend pour une balise HTML. |
| `useEffect(async () => ...)` interdit | l'effet doit renvoyer rien ou une fonction de cleanup ; une fonction `async` renvoie une promesse. D'où la fonction `async function fetchTrips()` **dans** l'effet, appelée juste après. |
| `setState` directement dans un effet | règle eslint (react-hooks v7) : seulement dans le `.then()`. D'où `refreshTrip` séparé, et `jourActif` **calculé** à chaque affichage au lieu d'être un state mis à jour par un effet. |
| carte Leaflet cassée | il faut importer le CSS de Leaflet (`main.jsx`) et donner une **hauteur** au conteneur (sinon 0 px). |
| icônes Leaflet invisibles | Vite change les chemins des images → `lib/leafletIcons.js` les répare. |
| worker MapLibre introuvable | `setWorkerUrl(workerUrl)` avec `?url` dans `FondCarte.jsx`. |
| StrictMode | en dev, React lance les effets **2 fois** exprès pour trouver les bugs. Normal de voir 2 requêtes dans l'onglet Réseau. Rien en production. |
| `annule = true` dans les effets (`useLieux`, `usePhotoDestination`) | si la réponse arrive après que l'utilisateur a changé de destination, on l'ignore (sinon on afficherait une vieille réponse). |
| `[...liste]` avant `.sort()` (`trierVoyages`) | `sort()` modifie le tableau d'origine ; on ne doit jamais modifier un state directement. |
| `.reverse()` sur `passesFiltres` | ok ici car `filter` a déjà créé un **nouveau** tableau. |

Petite différence que le prof pourrait repérer : `DashboardMap.jsx` teste `step.latitude && step.longitude` (une latitude de 0 serait ignorée), alors que `TripMap.jsx` teste `!= null` (plus juste). Pas grave pour des voyages réels, mais je sais l'expliquer.

---

## 7. Questions du prof : entraîne-toi

Du plus simple au plus dur. Je réponds à voix haute, puis je vérifie.

**1. C'est quoi React, en une phrase ?**
<details><summary>Réponse</summary>
Une bibliothèque JavaScript qui dessine l'interface dans le navigateur à partir de composants. Le serveur envoie un `index.html` presque vide et React remplit la `div#root`, puis met à jour la page quand les données changent, sans la recharger.
</details>

**2. Quelle différence avec ton site en PHP ?**
<details><summary>Réponse</summary>
En PHP, le serveur génère le HTML à chaque page et le navigateur recharge tout. Ici, la page est générée par JavaScript dans le navigateur ; les données viennent de Supabase par des requêtes, et seul ce qui change est redessiné. Le « serveur » ne sert que les données (et la sécurité via la RLS).
</details>

**3. Pourquoi `className` et pas `class` ?**
<details><summary>Réponse</summary>
Le JSX est du JavaScript, et `class` est un mot réservé de JavaScript (pour les classes). React utilise donc `className`, qui devient l'attribut `class` dans le HTML final.
</details>

**4. C'est quoi un composant ? Donne un exemple.**
<details><summary>Réponse</summary>
Une fonction qui commence par une majuscule et renvoie du JSX. Exemple : `TripCard` reçoit un voyage en prop et affiche sa carte ; le Dashboard l'utilise une fois par voyage.
</details>

**5. C'est quoi une prop ? Et `children` ?**
<details><summary>Réponse</summary>
Une prop est un paramètre passé par le parent, comme un attribut : `<TripCard trip={trip} />`. `children` est ce qu'on met entre les balises : dans `<RequireAuth><NewTrip /></RequireAuth>`, `children` vaut `<NewTrip />`.
</details>

**6. Pourquoi `<Link>` et pas `<a href>` ?**
<details><summary>Réponse</summary>
Un `<a>` recharge toute la page depuis le serveur. `<Link>` change l'URL avec JavaScript et React Router affiche la bonne page sans rechargement : c'est plus rapide et on garde l'état (le user connecté, le cache).
</details>

**7. À quoi sert `e.preventDefault()` dans `handleSubmit` ?**
<details><summary>Réponse</summary>
Par défaut, envoyer un formulaire HTML recharge la page (comme un POST en PHP). `preventDefault()` bloque ce comportement pour qu'on gère l'envoi nous-mêmes en JavaScript avec Supabase.
</details>

**8. Explique `useState` avec un exemple de ton code.**
<details><summary>Réponse</summary>
`const [recherche, setRecherche] = useState("")` dans le Dashboard. Chaque lettre tapée appelle `setRecherche`, React relance la fonction `Dashboard()`, et le `filter` donne la nouvelle liste. Une variable normale ne déclencherait pas de nouvel affichage.
</details>

**9. Pourquoi `.map` a besoin d'une `key` ? Pourquoi pas l'index ?**
<details><summary>Réponse</summary>
La `key` permet à React de savoir quel élément est lequel d'un affichage à l'autre, pour ne mettre à jour que ce qui a changé. L'index change quand on trie ou filtre la liste, donc React confondrait les éléments ; l'`id` de la base, lui, ne change jamais.
</details>

**10. Comment tu affiches le message d'erreur seulement s'il y en a un ?**
<details><summary>Réponse</summary>
Avec `{error && <p>...</p>}` : si `error` est une chaîne vide (faux), rien n'est affiché ; sinon le paragraphe apparaît. Pour choisir entre deux choses j'utilise le ternaire, ex. `{envoi ? "Connexion..." : "Se connecter"}`.
</details>

**11. Comment sont protégées les pages réservées ?**
<details><summary>Réponse</summary>
Dans `App.jsx`, les routes privées sont enveloppées dans `RequireAuth`. Il lit `user` avec `useAuth()` : pendant le chargement il affiche un Spinner, pas connecté il redirige vers `/login` avec `<Navigate>`, sinon il affiche `children`. Mais la vraie sécurité des données est la RLS côté Supabase.
</details>

**12. Comment l'appli sait qui est connecté, partout ?**
<details><summary>Réponse</summary>
`AuthProvider` (dans `AuthContext.jsx`) entoure toute l'appli dans `main.jsx`. Il demande la session à Supabase au démarrage, écoute les changements avec `onAuthStateChange`, et met `{ user, loading }` dans un Context. Chaque composant le lit avec `useAuth()`.
</details>

**13. C'est quoi `useEffect` et que veut dire le `[]` ?**
<details><summary>Réponse</summary>
Du code lancé après l'affichage, pour parler avec l'extérieur (ici Supabase). Le tableau liste les valeurs qui doivent le relancer ; `[]` veut dire « une seule fois, à l'arrivée du composant ». Dans TripDetail c'est `[id]` : on recharge si l'id du voyage change.
</details>

**14. Pourquoi la fonction dans `useEffect` n'est pas `async` directement ?**
<details><summary>Réponse</summary>
Un effet doit renvoyer soit rien, soit une fonction de nettoyage. Une fonction `async` renvoie toujours une promesse, ce que React n'accepte pas. Donc je crée `async function fetchTrips()` à l'intérieur et je l'appelle juste après.
</details>

**15. Ta clé Supabase est visible dans le navigateur. C'est grave ?**
<details><summary>Réponse</summary>
Non, c'est une clé publique (« publishable »), faite pour être dans le code du navigateur. Elle permet seulement de parler à Supabase ; ce qu'on a le droit de lire ou modifier est décidé par la RLS côté serveur, selon l'utilisateur connecté. La clé secrète (service role) n'est jamais dans l'appli.
</details>

**16. Explique la RLS et comment tu l'utilises.**
<details><summary>Réponse</summary>
Des règles dans Postgres qui filtrent les lignes selon l'utilisateur qui fait la requête. Sur `trips`, on ne voit que les lignes où `user_id` est notre id ; sur `steps`, une règle avec `exists` vérifie que le voyage parent est à nous. Résultat : mon `select` du Dashboard n'a pas besoin de `WHERE user_id`.
</details>

**17. Que fait `select("*, steps(*)")` ?**
<details><summary>Réponse</summary>
Il prend toutes les colonnes du voyage et, grâce à la clé étrangère `trip_id`, ajoute un tableau `steps` avec ses étapes. C'est une jointure en une seule requête, au lieu d'une requête pour le voyage et une autre pour les étapes.
</details>

**18. Que se passe-t-il pour les étapes quand on supprime un voyage ?**
<details><summary>Réponse</summary>
Elles sont supprimées automatiquement par Postgres grâce au `on delete cascade` sur `steps.trip_id`. Le code ne fait donc qu'un `delete` sur `trips`, après un `window.confirm`.
</details>

**19. Comment est calculé le budget dépensé ?**
<details><summary>Réponse</summary>
Avec `reduce` sur les étapes : on part de 0 et on ajoute `Number(s.cout) || 0` pour chaque étape. Pas de requête en plus : c'est recalculé à chaque affichage à partir de `trip.steps`, donc ça se met à jour tout seul après un ajout. `BudgetBar` passe en ambre au-dessus de 80 % et en rouge si on dépasse.
</details>

**20. Comment le clic sur la carte remplit le formulaire, alors que ce sont deux composants différents ?**
<details><summary>Réponse</summary>
Le state `newStep` est dans le parent commun, TripDetail. TripMap reçoit `onMapClick` en prop et l'appelle avec `{ lat, lon }` ; TripDetail fait `setNewStep` ; StepForm reçoit `newStep` en prop et se redessine avec la position. On a « remonté le state » pour le partager.
</details>

**21. Pourquoi `key={id}` sur `<TripDetail>` ?**
<details><summary>Réponse</summary>
Passer de `/trips/1` à `/trips/2` garde la même route, donc React réutiliserait le même composant avec les anciens states (onglet, formulaire, jour choisi). Avec une `key` qui change, React jette l'ancien composant et en crée un neuf, avec des states remis à zéro.
</details>

**22. Pourquoi `lazy()` et `Suspense` ?**
<details><summary>Réponse</summary>
Pour découper le code : une page `lazy` n'est téléchargée que quand on y va. TripDetail embarque Leaflet et MapLibre, qui sont lourds. `Suspense` affiche un Spinner pendant le téléchargement. Le fichier principal est passé de 512 kB à environ 50 kB.
</details>

**23. Comment évites-tu d'appeler Photon à chaque lettre tapée ?**
<details><summary>Réponse</summary>
Dans `DestinationInput`, l'effet attend 300 ms avec `setTimeout`. Si je tape une autre lettre avant, le cleanup fait `clearTimeout` et `controller.abort()` sur l'ancienne requête. En plus, le cache renvoie directement un texte déjà cherché.
</details>

**24. Explique ton cache. Pourquoi garder la promesse et pas juste le résultat ?**
<details><summary>Réponse</summary>
`avecCache` regarde d'abord en mémoire (une `Map`), puis dans le localStorage si c'est persistant, et seulement sinon fait la requête. Garder la promesse tout de suite permet à deux composants qui demandent la même chose en même temps de partager une seule requête. En cas d'erreur, la clé est effacée pour réessayer plus tard.
</details>

**25. Pourquoi `useCallback` dans StepForm et `useMemo` dans useLieux ?**
<details><summary>Réponse</summary>
À chaque affichage, une fonction ou un tableau créés dans un composant sont de nouveaux objets. Comme ils sont dans les dépendances d'un `useEffect` (dans DestinationInput), l'effet croirait qu'ils ont changé et se relancerait en boucle. `useCallback` (fonction) et `useMemo` (valeur) gardent le même objet tant que leurs dépendances ne changent pas.
</details>

---

## 8. Exercices pour vérifier que tu as compris

Je lance `npm run dev`, je fais l'exercice, j'observe, puis **j'annule mon changement** (Ctrl+Z ou `git checkout -- fichier`).

### Exercice 1 : la valeur de départ d'un state
- **Fais :** dans `Dashboard.jsx`, change `useState("date")` (le state `tri`) en `useState("nom")`.
- **Observe :** en arrivant sur Mes voyages, les voyages sont triés par nom et le menu affiche déjà « Trier par nom ».
- **Pourquoi :** la valeur entre parenthèses n'est utilisée qu'au **premier** affichage. Le `<select value={tri}>` affiche toujours la valeur du state.

### Exercice 2 : compter les affichages et les effets
- **Fais :** dans `Dashboard.jsx`, ajoute `console.log("effet")` au début du `useEffect`, et `console.log("affichage")` juste après les `useState`.
- **Observe** (console F12) : « effet » apparaît **2 fois** au chargement, puis plus jamais, même quand je tape dans la recherche. « affichage » apparaît à **chaque lettre** tapée.
- **Pourquoi :** `[]` = l'effet ne tourne qu'au montage. Le « 2 fois » vient de `<StrictMode>` (en dev seulement). Chaque `setRecherche` relance la fonction du composant, mais pas l'effet.

### Exercice 3 : sans le `[]` (attention, à annuler vite)
- **Fais :** dans `Dashboard.jsx`, enlève le `[]` à la fin du `useEffect`. Ouvre l'onglet **Réseau** (F12) avant.
- **Observe :** les requêtes vers Supabase partent **en boucle**.
- **Pourquoi :** sans tableau, l'effet tourne après **chaque** affichage. Or il fait `setTrips(data)` → nouvel affichage → effet → requête → `setTrips` → ... C'est la boucle infinie. **Remets le `[]`.**

### Exercice 4 : la RLS en vrai
- **Fais :** ouvre un de tes voyages et copie l'URL (`/trips/42`). Déconnecte-toi, crée un 2e compte, connecte-toi et colle l'URL.
- **Observe :** « Ce voyage n'existe pas. »
- **Pourquoi :** la requête part bien, mais la RLS ne renvoie **aucune ligne** car le voyage n'est pas au 2e compte. `.single()` renvoie une erreur, `trip` reste `null`. La sécurité est dans la base, pas dans le React.

### Exercice 5 : `0` au lieu de `null`
- **Fais :** dans `TripDetail.jsx`, `handleSubmitStep`, remplace les deux `: null` de `latitude` et `longitude` par `: 0`. Ajoute une étape **sans** cliquer sur la carte.
- **Observe :** une épingle apparaît dans l'océan au large de l'Afrique, et la carte dézoome pour la montrer.
- **Pourquoi :** `(0, 0)` est un vrai point. `null` veut dire « pas de position ». **Annule, puis supprime cette étape.**

### Exercice 6 : l'attente de 300 ms et le cache de Photon
- **Fais :** onglet **Réseau** ouvert, filtre « photon ». Sur Nouveau voyage, tape vite « Lisbonne ». Puis efface tout et retape « Lisbonne ».
- **Observe :** la 1re fois, **une seule** requête (ou très peu) après que tu t'arrêtes. La 2e fois, **aucune** requête.
- **Pourquoi :** `setTimeout` de 300 ms + `clearTimeout` à chaque lettre (DestinationInput) ; puis `avecCache` qui a gardé la réponse en mémoire (`photon.js`).

### Exercice 7 : le cache dans le localStorage
- **Fais :** F12 → **Application** → Local Storage → ton site. Cherche les clés qui commencent par `cache:` (ex : `cache:geo:rome, italie`, `cache:photo2:rome`). Supprime `cache:geo:...` de ta destination, puis recharge la page du voyage avec l'onglet Réseau ouvert.
- **Observe :** une requête vers `nominatim.openstreetmap.org` repart, et la clé réapparaît. Recharge encore : plus de requête.
- **Pourquoi :** `geocodeDestination` appelle `avecCache(..., true)` : `true` = persistant, gardé dans le localStorage même après un rechargement.

### Exercice 8 : changer une règle d'affichage
- **Fais :** dans `BudgetBar.jsx`, change `ratio > 80` en `ratio > 30`. Ouvre un voyage dont le budget est utilisé à 40-70 %.
- **Observe :** la barre devient **ambre** au lieu de verte, partout (en-tête du voyage, cartes du dashboard, onglet Budget).
- **Pourquoi :** c'est le **même composant** `BudgetBar` réutilisé à 3 endroits : je change la règle une fois, elle s'applique partout. C'est l'intérêt des composants.

Bonus : change la 1re couleur de `lib/couleurs.js` (`"#f43f5e"`). Les épingles du jour 1, la pastille du jour 1 et le trait du trajet changent ensemble : une seule source pour la couleur d'un jour.

---

*Avant l'oral : relis la partie 4 à voix haute, puis fais les 25 questions sans regarder les réponses. Ce qui coince → retourne dans le code au fichier indiqué.*
