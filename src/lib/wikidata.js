import { avecCache } from "./cache";
import { ENTETES, estUnePhoto, trouverCategorie } from "./wikipedia";

// loisirs autour d'un point (parcs d'attractions, zoos, stades, théâtres...)
// via Wikidata : la base de données derrière Wikipédia, gratuite et sans clé.
// Wikipédia seul trouvait très peu de loisirs (à Rome : juste le Stadio Olimpico).
//
// On l'interroge en SPARQL, un langage de requête pour ce genre de base :
// "les éléments à moins de 10 km, qui SONT un zoo / un stade / ..., triés par
// nombre de pages Wikipédia (= à peu près leur célébrité)"
//
// Attention : ce serveur est lent (de 4 à 30 secondes selon la ville). Les lieux
// Wikipédia s'affichent d'abord et ceux-ci arrivent après (voir useLieux).

// les types Wikidata qu'on garde (les Q... sont les numéros de Wikidata)
const TYPES = [
  "Q194195", // parc d'attractions
  "Q2416723", // parc à thème
  "Q740326", // parc aquatique
  "Q43501", // zoo
  "Q2281788", // aquarium
  "Q483110", // stade
  "Q1060829", // salle de concert
  "Q153562", // opéra
  "Q24354", // théâtre (le bâtiment)
];

function requeteSparql(lat, lon) {
  // attention : Wikidata écrit les points "longitude latitude" (dans l'autre sens)
  return `
SELECT ?lieu ?nom ?description ?coord ?image ?liens WHERE {
  SERVICE wikibase:around {
    ?lieu wdt:P625 ?coord .
    bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral ;
                    wikibase:radius "10" .
  }
  VALUES ?type { ${TYPES.map((t) => `wd:${t}`).join(" ")} }
  ?lieu wdt:P31 ?type .
  ?lieu wikibase:sitelinks ?liens .
  OPTIONAL { ?lieu wdt:P18 ?image }
  SERVICE wikibase:label {
    bd:serviceParam wikibase:language "fr,en" .
    ?lieu rdfs:label ?nom ; schema:description ?description .
  }
}
ORDER BY DESC(?liens)
LIMIT 30`;
}

// "Point(12.49 41.89)" -> { lat: 41.89, lon: 12.49 }
function lirePoint(texte) {
  const [lon, lat] = texte.replace("Point(", "").replace(")", "").split(" ").map(Number);
  return { lat, lon };
}

// l'image vient en ".../Special:FilePath/Teatro%20Valle.jpg" : on demande une
// petite version (?width=400) et on garde seulement les vraies photos
function photo(adresse) {
  if (!adresse) return null;
  const nomFichier = decodeURIComponent(adresse.split("/").pop());
  return estUnePhoto(nomFichier) ? `${adresse}?width=400` : null;
}

async function chercherDansWikidata(lat, lon) {
  const url = "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(requeteSparql(lat, lon));
  // au bout de 30 secondes on abandonne (le serveur est parfois très lent)
  const response = await fetch(url, { ...ENTETES, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error("Wikidata indisponible");
  const data = await response.json();

  const lieux = [];
  for (const ligne of data.results.bindings) {
    const id = `wd-${ligne.lieu.value.split("/").pop()}`;
    // un lieu peut revenir plusieurs fois (2 types, 2 photos...) : on garde le 1er
    if (lieux.some((l) => l.id === id)) continue;
    // sans nom en français ni en anglais, Wikidata renvoie juste son numéro
    // ("Q12345") : pas affichable, on saute
    if (/^Q\d+$/.test(ligne.nom.value)) continue;

    const description = ligne.description?.value ?? "";
    const categorie = trouverCategorie(ligne.nom.value, description);
    lieux.push({
      id,
      titre: ligne.nom.value,
      description,
      // un théâtre antique sort en "monument", c'est mieux que "autre"
      categorie: categorie === "autre" ? "loisirs" : categorie,
      ...lirePoint(ligne.coord.value),
      image: photo(ligne.image?.value),
      url: ligne.lieu.value,
    });
  }
  return lieux;
}

// gardé aussi dans le localStorage : vu la lenteur, on ne refait pas la requête
// à chaque visite (et les zoos ne bougent pas souvent)
export function chercherLoisirs(lat, lon) {
  return avecCache(`loisirs:${lat},${lon}`, () => chercherDansWikidata(lat, lon), true);
}
