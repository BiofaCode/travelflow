import { useState } from "react";

// photo qui apparaît en fondu une fois chargée (au lieu de s'afficher par morceaux)
// key={src} côté parent : une nouvelle photo = un nouveau composant = repart invisible
// srcSet (optionnel) : plusieurs tailles, le navigateur choisit selon la largeur de l'écran
export default function ImageFondu({ src, srcSet, className = "" }) {
  // useState : variable "surveillée" par React. Quand setChargee(true) est appelé,
  // le composant se redessine et la classe passe à opacity-100
  const [chargee, setChargee] = useState(false);
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? "100vw" : undefined}
      alt=""
      onLoad={() => setChargee(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
        chargee ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  );
}
