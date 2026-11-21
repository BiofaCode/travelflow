import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import './index.css'
import 'leaflet/dist/leaflet.css'
import App from './App.jsx'

// point d'entrée de l'appli : index.html charge ce fichier (<script src="/src/main.jsx">)
// createRoot prend la <div id="root"> vide de index.html et React dessine
// toute l'appli dedans. Ensuite c'est React qui modifie la page, plus le serveur.
createRoot(document.getElementById('root')).render(
  // StrictMode : en dev seulement, React lance certains composants/effets 2 fois
  // exprès pour repérer les bugs. Ne change rien en production.
  <StrictMode>
    {/* BrowserRouter doit envelopper App pour que Link/useParams/etc marchent */}
    <BrowserRouter>
      {/* AuthProvider donne accès au user connecté partout via useAuth() */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
