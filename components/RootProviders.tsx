import React from 'react';
// 🚨 CORRECTION : Utilisation des importations nommées avec accolades {}
// Nous supposons que AuthProvider et PokedexProvider sont exportés avec 'export const'.
import { AuthProvider } from '../context/AuthContext';
import { PokedexProvider } from '../context/PokedexContext';

/**
 * Ce composant enveloppe l'intégralité de l'application avec tous les Contextes requis.
 * Il est utilisé dans _layout.js pour garantir que tous les hooks de contexte 
 * (comme useAuth et usePokedex) fonctionnent partout dans l'application.
 */
export const RootProviders = ({ children }) => {
    return (
        // 1. AuthProvider doit être la racine, car PokedexProvider en dépend (via useAuth).
        <AuthProvider>
            {/* 2. PokedexProvider dépend de l'état userId et db fourni par AuthProvider. */}
            <PokedexProvider>
                {/* 3. Les enfants de l'application (votre navigation Stack) */}
                {children}
            </PokedexProvider>
        </AuthProvider>
    );
};