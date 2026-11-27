import { useContext } from "react";
import { AuthContext } from "../context/authContext";

// juste un raccourci pour pas écrire useContext(AuthContext) à chaque fois
// utilisé dans App, Navbar, RequireAuth, les pages... : const { user, loading } = useAuth();
// un "hook" = une fonction qui commence par use et qui utilise d'autres hooks React
export function useAuth() {
  return useContext(AuthContext);
}
