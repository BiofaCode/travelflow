import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import TripSearchBar from "../TripSearchBar";

// barre de l'accueil : on prépare juste le voyage et on envoie
// les infos à /trips/new dans l'URL
export default function SearchBar() {
  const { user } = useAuth();
  // navigate("/page") = changer de page depuis le code (après une action, pas un clic sur un lien)
  const navigate = useNavigate();

  function handleSubmit({ destination, debut, fin, voyageurs }) {
    // pas connecté -> d'abord créer un compte
    if (!user) {
      navigate("/signup");
      return;
    }

    // URLSearchParams fabrique "destination=Rome&debut=..." (comme un $_GET en PHP)
    // NewTrip relit ces valeurs pour pré-remplir le formulaire
    const params = new URLSearchParams({ destination, debut, fin, voyageurs: String(voyageurs) });
    navigate(`/trips/new?${params.toString()}`);
  }

  // on réutilise la même barre que la page Nouveau voyage, on lui donne juste quoi faire à l'envoi
  return <TripSearchBar onSubmit={handleSubmit} texteBouton="Créer" />;
}
