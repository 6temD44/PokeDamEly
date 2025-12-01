import { Redirect } from 'expo-router';
import { auth } from '../firebaseConfig'; 

export default function StartPage() {
  const user = auth.currentUser; 

  // L'application essaie de charger la route "/"
  // On redirige immédiatement, même si l'état est encore en cours de chargement.
  
  if (user) {
    // Si connecté (ou si le jeton existe), on va à la page d'accueil de l'app.
    return <Redirect href="/(app)/pokemons" />;
  } 
  
  // Sinon (déconnecté ou chargement), on va à la page de connexion.
  return <Redirect href="/(auth)/login" />;
}