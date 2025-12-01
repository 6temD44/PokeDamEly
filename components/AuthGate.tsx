import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; 
import { router } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { useTheme } from 'react-native-paper';

interface AuthGateProps {
    children: React.ReactNode;
}

export default function AuthGate({ children }: AuthGateProps) {
    // Nous récupérons 'loading' (état initial de vérification Firebase) et 'user'.
    const { user, loading } = useAuth(); 
    const theme = useTheme();

    useEffect(() => {
        // 1. Si la vérification initiale est en cours, on attend.
        if (loading) return; 

        // 2. Si l'utilisateur est déconnecté (loading est false et user est null)
        if (!user) {
            // On force la redirection vers la page de connexion
            router.replace('/(auth)/login');
        } 
        // 3. Si l'utilisateur est connecté (loading est false et user est object),
        // on ne fait rien dans l'useEffect. Le composant rendra les 'children'.

    }, [user, loading]); 

    // 🛑 CORRECTION MAJEURE : Rendu conditionnel
    // On utilise UNIQUEMENT 'loading' pour afficher l'écran de chargement.
    if (loading) { 
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={{ color: theme.colors.onBackground, marginTop: 10 }}>Vérification de la session...</Text>
            </View>
        );
    }
    
    // Rendre les enfants si la vérification est terminée (loading est false).
    return children;
}