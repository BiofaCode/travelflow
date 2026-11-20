import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroPhotos from "../components/home/HeroPhotos";
import AppPreview from "../components/home/AppPreview";
import SearchBar from "../components/home/SearchBar";

// ce que fait l'appli, en 4 points (sans icônes : une simple liste suffit)
const fonctionnalites = [
  {
    titre: "Le planning",
    texte: "Une journée = une liste d'étapes, triées par heure. Entre deux étapes tu vois le temps de trajet.",
  },
  {
    titre: "La carte",
    texte: "Chaque étape a son épingle, avec une couleur par jour. Tu cliques sur la carte pour placer un lieu.",
  },
  {
    titre: "Des idées",
    texte: "Musées, parcs, stades... autour de ta destination, tirés de Wikipédia. Un clic et c'est dans le planning.",
  },
  {
    titre: "Le budget",
    texte: "Tu mets le prix de chaque étape, l'appli fait le total et te dit ce qu'il reste (par personne aussi).",
  },
];

// page d'accueil quand on n'est pas connecté
// avant : une "landing page" classique (mot en dégradé dans chaque titre, 6 cartes
// à icônes, "Comment ça marche ?", bandeau "Prêt à partir ?"). Je l'ai simplifiée
// pour aller droit au but : un titre, la barre, l'aperçu et 4 points
export default function Home() {
  return (
    <div className="flex flex-col gap-20 sm:gap-24 pb-10">
      {/* ---------- haut de page ---------- */}
      <section className="pt-6 sm:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-50 leading-tight">
              Ton voyage, jour par jour, sur une carte.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-lg">
              Les étapes, la carte et le budget sur une seule page, au lieu de notes
              éparpillées entre ton téléphone, tes mails et Google Maps.
            </p>
          </div>

          {/* photos de destinations (Wikipédia) */}
          <HeroPhotos />
        </div>

        <div className="mt-12">
          <SearchBar />
        </div>
      </section>

      {/* ---------- aperçu + ce que ça fait ---------- */}
      <section className="grid items-center gap-12 lg:grid-cols-2">
        <AppPreview />

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-50">
            Ce que tu peux faire
          </h2>
          <dl className="mt-6 divide-y divide-slate-800 border-y border-slate-800">
            {fonctionnalites.map((f) => (
              <div key={f.titre} className="py-4 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-4">
                <dt className="font-bold text-slate-100">{f.titre}</dt>
                <dd className="mt-1 text-sm text-slate-400 leading-relaxed sm:mt-0">{f.texte}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- fin de page ---------- */}
      <section className="border-t border-slate-800 pt-10 text-center">
        <p className="text-slate-300">
          C'est gratuit, il faut juste un compte (une adresse e-mail et un mot de passe).
        </p>
        <Link to="/signup" className="btn-primary mt-5">
          Créer un compte
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
