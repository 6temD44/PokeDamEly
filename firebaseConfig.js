// IMPORTS FIREBASE
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth'; 

// On importe Platform pour vérifier l'environnement (Mobile vs. Web)
import { Platform } from 'react-native'; 

// AsyncStorage est nécessaire seulement pour le mobile
import AsyncStorage from '@react-native-async-storage/async-storage';

// =======================================================
// 1. CONFIGURATION DE SECOURS (POUR L'ENVIRONNEMENT DE BUILD/EXPORT)
// =======================================================
const fallbackConfig = {
    // 🚨 VEUILLEZ VÉRIFIER ET METTRE À JOUR CES CLÉS SI NÉCESSAIRE 🚨
    apiKey: "AIzaSyDZzQwpIvSpnF3umzI70maMnsgqNk1CGSI", 
    authDomain: "pokedamely.firebaseapp.com",
    projectId: "pokedamely",
    storageBucket: "pokedamely.firebasestorage.app",
    messagingSenderId: "744551985526",
    appId: "1:744551985526:web:b2c0ffa19c5819dcbd0a57"
};

// =======================================================
// 2. GESTION DE L'APP ID ET DE LA CONFIGURATION
// =======================================================

// Export de l'appId avec un fallback UUID nul pour satisfaire la validation du service
export const appId = typeof __app_id !== 'undefined' ? __app_id : '00000000-0000-0000-0000-000000000000';

// Déterminer la configuration: On commence avec le fallback.
let finalFirebaseConfig = fallbackConfig; 

// Si __firebase_config est défini (runtime Canvas), on le parse et on l'utilise.
if (typeof __firebase_config !== 'undefined' && __firebase_config !== '{}') {
    try {
        const parsedConfig = JSON.parse(__firebase_config);
        // S'assurer que la configuration n'est pas vide après parsing
        if (Object.keys(parsedConfig).length > 0) {
            finalFirebaseConfig = parsedConfig; 
        }
    } catch (e) {
        console.error("Erreur de parsing de __firebase_config, utilisation de la configuration de secours.", e);
    }
}

console.log("Firebase Config utilisée (pour Démarrage/Build):", finalFirebaseConfig.projectId);


// 3. INITIALISATION DE L'APPLICATION
const app = initializeApp(finalFirebaseConfig);

// 4. GESTION DE L'AUTHENTIFICATION AVEC PERSISTANCE CONDITIONNELLE
let auth;

if (Platform.OS === 'web') {
    // Environnement Web (navigateur)
    auth = getAuth(app);
} else {
    // Environnement Mobile (iOS ou Android)
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
    });
}

// 5. INITIALISATION DE FIRESTORE (Base de données)
export const db = getFirestore(app); 

// 6. EXPORT DES SERVICES
export { auth };