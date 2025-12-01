import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
    getAuth, 
    onAuthStateChanged, 
    signInWithCustomToken, 
    signInWithEmailAndPassword,
    signOut // <-- Import nécessaire pour la déconnexion
} from 'firebase/auth';
import { db, auth, appId } from '../firebaseConfig'; // 🚨 Importe 'appId' et 'db', 'auth'
import { ActivityIndicator, Text } from 'react-native-paper'; 
import { View, StyleSheet } from 'react-native';

// Variables globales fournies par l'environnement Canvas
var __initial_auth_token = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : undefined;

// Définition de la structure de l'objet de contexte (inclut login et isLoading)
const initialContextState = {
    userId: null,
    db: null,
    auth: null, 
    appId: null, // L'ID d'application est exposé
    isAuthReady: false,
    currentUser: null,
    login: async (email, password) => { throw new Error("AuthProvider not initialized"); },
    logout: async () => {}, // Ajout de la fonction de déconnexion
    getPokedexCollectionPath: (userId) => { throw new Error("AuthProvider not initialized"); }, // 🚨 Ajout de la signature
    isLoading: false,
};

const AuthContext = createContext(initialContextState);

// Constante pour le nom de la collection de données privées
const POKEDEX_COLLECTION_NAME = "MyHouseholdPokedex";


// 🚨 1. DÉFINITION DE LA FONCTION UTILITAIRE DE CHEMIN 
/**
 * Construit le chemin Firestore sécurisé pour la collection privée de l'utilisateur.
 * Doit être exposée via useAuth pour être utilisée par PokedexContext.
 * @param {string | null} currentUserId - L'ID de l'utilisateur actuel.
 * @returns {string} Le chemin complet de la collection Firestore.
 */
const getPokedexCollectionPath = (currentUserId) => {
    if (!appId || !currentUserId) {
        // Retourne un chemin invalide en cas d'erreur ou d'attente
        return "artifacts/invalid/path"; 
    }
    // Chemin standard pour les données privées
    return `artifacts/${appId}/users/${currentUserId}/${POKEDEX_COLLECTION_NAME}`;
};


export const AuthProvider = ({ children }) => {
    const [userId, setUserId] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // 1. GESTION DE L'AUTHENTIFICATION INITIALE (CUSTOM TOKEN & LISTENER)
    useEffect(() => {
        let unsubscribe;
        
        // Fonction pour gérer l'état de l'utilisateur
        const setupAuthListener = () => {
             unsubscribe = onAuthStateChanged(auth, (user) => {
                 if (user) {
                    setUserId(user.uid);
                    setCurrentUser(user);
                 } else {
                    setUserId(null);
                    setCurrentUser(null);
                 }
                 // DÉBLOQUE L'AFFICHAGE de l'application APRÈS la vérification
                 setIsAuthReady(true);
             });
        };

        // Connexion avec le token Canvas si disponible
        if (__initial_auth_token) {
            signInWithCustomToken(auth, __initial_auth_token)
                .then(() => {
                    console.log("Authentification réussie via Custom Token.");
                    setupAuthListener(); 
                })
                .catch((error) => {
                    console.error("Erreur d'authentification par Custom Token. Passage à l'écoute standard.", error);
                    setupAuthListener(); 
                });
        } else {
            // Pas de token, on passe directement à l'écoute standard
            setupAuthListener();
        }

        // Nettoyage de l'écouteur
        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, []);

    // 2. FONCTIONS DE GESTION DES SESSIONS
    const login = async (email, password) => {
        setIsLoading(true);
        try {
            // onAuthStateChanged va capter cette connexion et mettre à jour userId
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error) {
            throw error; 
        } finally {
            // Note: setIsLoading(false) peut être déclenché plus tard dans 
            // onAuthStateChanged si le délai est important, mais ici c'est suffisant.
            setIsLoading(false); 
        }
    };

    const logout = async () => {
        setIsLoading(true);
        try {
            await signOut(auth);
            // onAuthStateChanged va capter la déconnexion et mettre à jour userId à null
        } catch (error) {
            console.error("Erreur de déconnexion:", error);
            throw error;
        } finally {
             setIsLoading(false);
        }
    };


    // 3. EXPOSITION DES VALEURS DU CONTEXTE
    const value = {
        userId,
        db,
        auth,
        appId, // Ajout de l'appId dans le contexte
        isAuthReady,
        currentUser,
        login, 
        logout, // Ajout de logout
        getPokedexCollectionPath, // 🚨 Ajout de la fonction au contexte
        isLoading, 
    };

    // 4. GESTION DE L'AFFICHAGE AVANT L'INITIALISATION
    // Si l'authentification n'est pas prête, affiche un indicateur de chargement
    if (!isAuthReady) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator animating={true} size="large" />
                <Text style={{ marginTop: 10 }}>Chargement de l'application...</Text>
            </View>
        );
    }

    // Le code suivant n'est exécuté que si isAuthReady est VRAI.
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined || context === null) {
        throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
    }
    return context;
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});