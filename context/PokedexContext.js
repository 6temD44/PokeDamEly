import React, { createContext, useContext, useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, doc, deleteDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext'; // Assurez-vous que ce chemin est correct

// Nom de la collection que l'utilisateur a confirmé
const POKEDEX_COLLECTION_NAME = "MyHouseholdPokedex";

// 1. Définition de la structure de l'objet de contexte 
const initialContextState = {
    pokedex: [],
    isLoading: true,
    addPokemon: async (newPokemon) => { console.error("PokedexProvider non chargé."); },
    removePokemon: async (pokemonId) => { console.error("PokedexProvider non chargé."); },
};

// Valeur initiale du contexte
const PokedexContext = createContext(initialContextState);

export const PokedexProvider = ({ children }) => {
    // 🚨 Mise à jour : Récupération de la fonction getPokedexCollectionPath depuis useAuth
    const { db, userId, isAuthReady, getPokedexCollectionPath } = useAuth(); 
    
    // État pour stocker les données du Pokedex
    const [pokedexData, setPokedexData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // 🚨 Ajout d'une vérification de garde précoce pour gérer le timing de rendu
    // Si l'un des services critiques ou la fonction de chemin est manquant,
    // on attend que l'AuthContext soit totalement initialisé.
    if (!db || typeof getPokedexCollectionPath !== 'function') {
        // Option 1: Afficher un loader si AuthContext est en cours de chargement
        // Puisque AuthProvider gère déjà isAuthReady, cette vérification est surtout pour
        // s'assurer que les valeurs non définies ne sont pas déstructurées.
        if (!isAuthReady) {
            return children; // Retourne simplement les enfants si AuthProvider est encore en cours d'initialisation
        }
    }


    // =======================================================
    // 2. GESTION DES REQUÊTES FIRESTORE (CRUD)
    // =======================================================

    // Fonction utilitaire pour obtenir la référence à la collection
    const getPokedexRef = () => {
        if (!db || !userId) {
            console.error("Impossible d'obtenir la référence: DB ou userId manquant.");
            return null;
        }
        const collectionPath = getPokedexCollectionPath(userId);
        if (collectionPath === "artifacts/invalid/path") {
            console.error("Chemin Firestore invalide.");
            return null;
        }
        return collection(db, collectionPath);
    };

    // Fonction pour ajouter un nouveau Pokémon
    const addPokemon = async (newPokemon) => {
        const pokedexRef = getPokedexRef();
        if (!pokedexRef) return;

        try {
            // Firestore génère automatiquement l'ID du document
            await addDoc(pokedexRef, newPokemon);
            console.log("Pokémon ajouté avec succès !");
        } catch (error) {
            console.error("Erreur lors de l'ajout du Pokémon :", error);
            // Afficher une alerte ou un message d'erreur personnalisé ici
        }
    };

    // Fonction pour supprimer un Pokémon
    const removePokemon = async (pokemonId) => {
        const pokedexRef = getPokedexRef();
        if (!pokedexRef || !pokemonId) return;

        try {
            const docRef = doc(pokedexRef, pokemonId);
            await deleteDoc(docRef);
            console.log(`Pokémon avec l'ID ${pokemonId} supprimé.`);
        } catch (error) {
            console.error("Erreur lors de la suppression du Pokémon :", error);
            // Afficher une alerte ou un message d'erreur personnalisé ici
        }
    };


    // =======================================================
    // 3. EFFECT POUR L'ÉCOUTE EN TEMPS RÉEL (READ)
    // =======================================================
    useEffect(() => {
        let unsubscribe = () => {};

        // Garde : Ne pas essayer de lire Firestore tant que l'authentification n'est pas prête
        // et que nous avons un userId valide
        if (!isAuthReady || !db || !userId) {
            if (isAuthReady) setIsLoading(false);
            return;
        }

        const pokedexRef = getPokedexRef();
        if (!pokedexRef) {
             setIsLoading(false);
             return;
        }

        console.log(`Initialisation de l'écouteur Firestore sur: ${pokedexRef.path}`);
        
        const q = query(pokedexRef);
        
        // Écouteur en temps réel (onSnapshot)
        unsubscribe = onSnapshot(q, (querySnapshot) => {
            const items = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                items.push({
                    id: doc.id,
                    ...data, // Utiliser toutes les données stockées
                });
            });

            setPokedexData(items);
            setIsLoading(false);
        }, (error) => {
            console.error("Erreur lors de la récupération des données du Pokedex: ", error);
            setIsLoading(false);
        });

        // Fonction de nettoyage
        return () => unsubscribe();
    }, [db, userId, isAuthReady, getPokedexCollectionPath]); // Ajout de la fonction comme dépendance

    const value = {
        pokedex: pokedexData,
        isLoading,
        addPokemon, // Ajout de la fonction
        removePokemon, // Ajout de la fonction
    };

    return <PokedexContext.Provider value={value}>{children}</PokedexContext.Provider>;
};

// Hook personnalisé pour accéder au contexte
export const usePokedex = () => {
    const context = useContext(PokedexContext);

    if (context === undefined) { 
        throw new Error('usePokedex doit être utilisé à l\'intérieur d\'un PokedexProvider');
    }
    
    return context;
};