// Fichier : data/card-utils.js

/**
 * Nettoie le nom complet d'une carte (ex: Tortank obscur ou Charizard-EX) pour obtenir le nom de base (ex: Tortank ou Charizard).
 * @param {string} cardName - Le nom complet de la carte.
 * @returns {string} Le nom de base du Pokémon, en minuscule, prêt pour la comparaison.
 */
export const cleanPokemonName = (cardName) => {
    if (!cardName) {
        return 'inconnu';
    }

    // Nous travaillons en minuscule pour la comparaison fiable
    let cleanedName = cardName.toLowerCase();

    // --- 1. Suppression des Suffixes de JEU et de RARETÉ ---
    cleanedName = cleanedName.replace(/\s(ex|mega|m|vmax|v|gx|level\s*x|star|prism\s*star|break|radiant|z|obscur|team\s*rocket|rocket|prime|delta\s*species)$/g, '');
    
    // --- 2. Suppression des Suffixes de FORME et de RÉGION ---
    cleanedName = cleanedName.replace(/\s(d'alola|de\s*galar|de\s*hisui|de\s*paldea|alolan|galarian|hisuan|paldean)$/g, '');

    // --- 3. Suppression des Attributions de DRESSEUR ---
    cleanedName = cleanedName.replace(/\s(d'|de\s*|du\s*|la\s*|les\s*)(ondine|pierre|red|sacha|bruno|blue|guzma|mia|max|trix)$/g, '');
    
    // --- 4. Nettoyage final ---
    
    // Supprimer les suffixes numériques et les tirets/espaces de fin
    cleanedName = cleanedName.replace(/\s\d+$/g, ''); 
    cleanedName = cleanedName.trim().replace(/-/g, ' '); 
    
    return cleanedName;
};