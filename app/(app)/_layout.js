import { Slot, Stack } from 'expo-router';
import AuthGate from '../../components/AuthGate';

// Ce layout s'applique à toutes les routes dans app/(app)
export default function AuthenticatedLayout() {
    // AuthGate est maintenant placé ici, entourant les slots de routage.
    // Il utilise les Hooks useAuth et useCollection, qui sont fournis par le RootLayout.
    return (
        <AuthGate>
            {/* Slot rend la route enfant correspondante (e.g., (tabs) ou [id].js) */}
            <Slot />
        </AuthGate>
    );
}

/*
NOTE IMPORTANTE : 
Si vous voulez que toutes vos routes protégées (tabs, details, etc.) utilisent la même en-tête, 
vous pouvez remplacer <Slot /> par <Stack />. 

Exemple pour utiliser une Stack pour toutes les routes (app) :
return (
    <AuthGate>
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="[id]" options={{ presentation: 'modal' }} />
        </Stack>
    </AuthGate>
);
*/