// Fichier : app/(auth)/_layout.tsx

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="login" 
        options={{ 
          headerShown: false, 
          title: 'Connexion' 
        }} 
      />
      {/* 👈 AJOUTEZ LA PAGE D'INSCRIPTION ICI */}
      <Stack.Screen 
        name="register" 
        options={{ 
          headerShown: false, // Vous pouvez choisir de garder l'en-tête ici si vous voulez le bouton de retour
          title: 'Inscription' 
        }} 
      />
    </Stack>
  );
}