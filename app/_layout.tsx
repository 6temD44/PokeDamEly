import { Stack, Redirect } from 'expo-router';
import { RootProviders } from '../components/RootProviders';
import { useAuth } from '../context/AuthContext'; // Assurez-vous que le chemin est correct

/**
 * Composant interne pour gérer la logique de redirection
 */
const RootLayoutContent = () => {
    // 1. Récupération de l'état d'authentification
    const { userId, isAuthReady } = useAuth();

    // 2. Affichage de l'état de chargement initial
    // Si l'état d'authentification n'est pas prêt, nous ne redirigeons pas.
    // Votre AuthContext est censé afficher un loader à ce moment.
    if (!isAuthReady) {
        return null;
    }

    // 3. Logique de Redirection
    // Si l'utilisateur est connecté (userId existe), mais qu'il essaie 
    // d'accéder à des chemins en dehors de l'application principale, on le force à y aller.
    if (userId) {
        // Redirige vers l'index du groupe (app), qui est maintenant votre liste Pokémon
        return <Redirect href="/(app)/" />; 
    }

    // Si l'utilisateur n'est PAS connecté, on le force vers l'écran de connexion.
    // Cela empêche l'accès aux pages du groupe (app).
    if (!userId) {
        // Redirige vers l'écran de connexion par défaut
        return <Redirect href="/(auth)/login" />;
    }

    // Retourne null si aucune redirection n'est nécessaire (théoriquement, ne devrait pas être atteint)
    return null;
};


// =================================================================
// COMPOSANT PRINCIPAL DE LAYOUT
// =================================================================

export default function RootLayout() {
    return (
        // RootProviders doit inclure AuthContext et CollectionContext
        <RootProviders>
            {/* La Stack définit la structure de navigation et les écrans disponibles.
              ATTENTION: Le fichier 'index' doit exister pour servir de point de départ.
            */}
            <Stack>
                {/* L'index.tsx sert de point de départ neutre avant la redirection. */}
                <Stack.Screen name="index" options={{ headerShown: false }} /> 
                
                {/* Groupe pour l'authentification (login, register, etc.) */}
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                
                {/* Groupe pour l'application principale (liste, détails, etc.) */}
                <Stack.Screen name="(app)" options={{ headerShown: false }} />
            </Stack>
            
            {/* RootLayoutContent est l'endroit où la logique de redirection est exécutée.
              Il écoute les changements dans l'AuthContext et met à jour la navigation.
            */}
            <RootLayoutContent /> 

        </RootProviders>
    );
}