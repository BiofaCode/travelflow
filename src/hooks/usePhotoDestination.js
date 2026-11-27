import { useEffect, useState } from "react";
import { photoDestination, photoEnTaille } from "../lib/wikipedia";

// photo Wikipédia d'une destination (voir photoDestination dans lib/wikipedia.js)
// utilisé par la couverture d'un voyage, les cartes du dashboard et l'accueil
// largeur : la taille de photo à demander (500, 960 ou 1280), selon la place
// qu'elle prend à l'écran
// renvoie { url, srcSet, fini } :
// - url : l'adresse de la photo, ou null (pas trouvée / pas encore)
// - srcSet : la même photo en plusieurs tailles (jusqu'à largeur), pour <img srcSet>
//   le navigateur prend la plus petite qui suffit : un téléphone n'a pas besoin de 1280 px
// - fini : la recherche est terminée pour CETTE destination
export function usePhotoDestination(destination, largeur = 960) {
  // on garde pour quelle destination est la photo, pour ne pas montrer
  // celle d'avant pendant qu'on cherche la nouvelle
  const [photo, setPhoto] = useState({ destination: "", url: null });

  useEffect(() => {
    if (!destination) return;
    // même astuce que useLieux : on ignore une réponse arrivée trop tard (destination changée)
    let annule = false;
    photoDestination(destination)
      .then((url) => {
        if (!annule) setPhoto({ destination, url });
      })
      .catch(() => {
        if (!annule) setPhoto({ destination, url: null });
      });
    return () => {
      annule = true;
    };
  }, [destination]);

  const fini = Boolean(destination) && photo.destination === destination;
  if (!fini || !photo.url) return { url: null, srcSet: undefined, fini };

  const srcSet = [500, 960, 1280]
    .filter((taille) => taille <= largeur)
    .map((taille) => `${photoEnTaille(photo.url, taille)} ${taille}w`)
    .join(", ");
  return { url: photoEnTaille(photo.url, largeur), srcSet, fini };
}
