// Supabase renvoie ses messages d'erreur en anglais ("Invalid login credentials"...)
// -> on traduit les plus fréquents, sinon on garde le message d'origine
const TRADUCTIONS = [
  ["invalid login credentials", "Email ou mot de passe incorrect."],
  ["email not confirmed", "Confirme d'abord ton adresse email (regarde dans tes mails)."],
  ["user already registered", "Un compte existe déjà avec cet email. Connecte-toi."],
  ["password should be at least", "Le mot de passe doit faire au moins 6 caractères."],
  ["invalid format", "L'adresse email n'est pas valide."],
  ["rate limit", "Trop d'essais en peu de temps. Réessaie dans quelques minutes."],
  ["for security purposes", "Trop d'essais en peu de temps. Réessaie dans quelques secondes."],
  ["failed to fetch", "Pas de connexion au serveur. Vérifie ta connexion Internet."],
];

export function traduireErreur(message = "") {
  const texte = message.toLowerCase();
  const trouvee = TRADUCTIONS.find(([anglais]) => texte.includes(anglais));
  return trouvee ? trouvee[1] : message;
}
