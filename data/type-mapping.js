// Fichier : data/type-mapping.js

export const TYPE_TRANSLATIONS = {
    // 🚨 CORRECTION : Les clés doivent être en minuscules pour correspondre à votre JSON
    "normal": "Normal",
    "fire": "Feu",
    "water": "Eau",
    "grass": "Plante", // C'est le type 'Plante' en FR, pas 'Herbe'
    "electric": "Électrik",
    "ice": "Glace",
    "fighting": "Combat",
    "poison": "Poison",
    "ground": "Sol",
    "flying": "Vol",
    "psychic": "Psy",
    "bug": "Insecte",
    "rock": "Roche",
    "ghost": "Spectre",
    "dragon": "Dragon",
    "steel": "Acier",
    "dark": "Ténèbres",
    "fairy": "Fée",
    "stellar": "Stellaire" // Ajout de types rares au cas où
    // ... vérifiez que tous les types présents dans votre JSON sont ici
};

/**
 * Fonction pour traduire une liste de types de l'Anglais au Français.
 * @param {string[]} englishTypes - Liste des types en anglais.
 * @returns {string[]} Liste des types traduits en français.
 */
export const translateTypes = (englishTypes) => {
    if (!englishTypes || englishTypes.length === 0) {
        return [];
    }
    
    return englishTypes.map(type => 
        // 🚨 Assurez-vous que le type est bien une chaîne de caractères
        TYPE_TRANSLATIONS[type] || type.charAt(0).toUpperCase() + type.slice(1)
    );
};