import { useEffect, useMemo, useState } from "react";
import { ajouterSansDoublon, chercherLieux } from "../lib/wikipedia";
import { chercherLoisirs } from "../lib/wikidata";

// lieux Wikipédia autour du centre, chargés seulement quand l'onglet est ouvert
// motCle (optionnel) : recherche précise ("musée", "voiture"...) au lieu des lieux populaires
// sans mot-clé, on ajoute aussi les loisirs de Wikidata (zoos, stades...). Ils
// arrivent plus tard (serveur lent) : on n'attend pas après eux pour afficher le reste
// utilisé par TripDetail (onglet Explorer + lieux populaires du formulaire d'étape)
export function useLieux(centre, actif, motCle = "") {
  const [etat, setEtat] = useState({ cle: "", lieux: [], error: "" });
  const [loisirs, setLoisirs] = useState({ cle: "", lieux: [] });

  const lat = centre?.[0];
  const lon = centre?.[1];
  const mot = (motCle || "").trim();
  // le mot-clé fait partie de la clé : un nouveau mot = une nouvelle recherche
  const cle = centre ? `${lat},${lon},${mot.toLowerCase()}` : "";
  const doitCharger = Boolean(actif && centre);

  useEffect(() => {
    // déjà chargé pour ce centre (et ce mot-clé) -> pas de nouvelle requête
    if (!doitCharger || etat.cle === cle) return;

    // annule : si le composant change de centre (ou disparaît) avant la réponse,
    // la fonction de nettoyage passe annule à true et on ignore l'ancienne réponse
    let annule = false;
    chercherLieux(lat, lon, mot)
      .then((lieux) => {
        if (!annule) setEtat({ cle, lieux, error: "" });
      })
      .catch((err) => {
        if (!annule) setEtat({ cle, lieux: [], error: err.message || "Erreur lors du chargement des lieux" });
      });

    return () => {
      annule = true;
    };
  }, [doitCharger, cle, lat, lon, mot, etat.cle]);

  // les loisirs (Wikidata), seulement pour les lieux populaires
  const cleLoisirs = centre ? `${lat},${lon}` : "";
  useEffect(() => {
    if (!doitCharger || mot || loisirs.cle === cleLoisirs) return;

    let annule = false;
    chercherLoisirs(lat, lon)
      .then((lieux) => {
        if (!annule) setLoisirs({ cle: cleLoisirs, lieux });
      })
      .catch(() => {
        // Wikidata en panne ou trop lent : pas grave, on a déjà les lieux Wikipédia
        if (!annule) setLoisirs({ cle: cleLoisirs, lieux: [] });
      });

    return () => {
      annule = true;
    };
  }, [doitCharger, mot, cleLoisirs, lat, lon, loisirs.cle]);

  const aJour = etat.cle === cle;
  const loisirsAJour = !mot && loisirs.cle === cleLoisirs;
  // useMemo : on garde le même tableau tant que rien ne change. Sinon il serait
  // recréé à chaque rendu, et le useCallback de StepForm (qui dépend de ces
  // lieux) relancerait la recherche en boucle
  const lieux = useMemo(() => {
    if (!aJour) return [];
    const tous = [...etat.lieux];
    // les loisirs à la fin, sans ceux que Wikipédia a déjà trouvés
    if (loisirsAJour) ajouterSansDoublon(tous, loisirs.lieux);
    return tous;
  }, [aJour, etat.lieux, loisirsAJour, loisirs.lieux]);

  return {
    lieux,
    loading: doitCharger && !aJour,
    error: aJour ? etat.error : "",
  };
}
