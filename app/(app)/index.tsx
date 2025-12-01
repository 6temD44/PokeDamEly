import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { useTheme } from 'react-native-paper';

// NOTE: Importez les données réelles et les utilitaires ici si nécessaire.
// Si ce fichier est votre écran principal de liste (et non le détail), il doit contenir :
// - La logique de recherche (TextInput)
// - L'affichage de la grille (FlatList)
// - La navigation vers l'écran de détail ([id].tsx)

// Données de base mockées pour le Pokédex
const mockPokemonList = [
    { id: 1, name_fr: "Bulbizarre", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png" },
    { id: 4, name_fr: "Salamèche", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png" },
    { id: 7, name_fr: "Carapuce", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png" },
    { id: 25, name_fr: "Pikachu", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" },
];

/**
 * Composant pour un élément de la liste
 */
const PokemonListItem = ({ pokemon }) => {
    const { colors } = useTheme();
    
    // Fonction pour naviguer vers l'écran de détail
    const handlePress = () => {
        // Navigue vers /app/[id].tsx (où id est l'ID du Pokémon)
        router.push(`/(app)/${pokemon.id}`);
    };

    return (
        <TouchableOpacity style={[listStyles.itemContainer, { backgroundColor: colors.surface }]} onPress={handlePress}>
            {/* L'image est omise pour rester simple, mais elle irait ici */}
            <Text style={[listStyles.idText, { color: colors.primary }]}>N°{pokemon.id.toString().padStart(3, '0')}</Text>
            <Text style={[listStyles.nameText, { color: colors.onSurface }]} numberOfLines={1}>
                {pokemon.name_fr}
            </Text>
        </TouchableOpacity>
    );
};

// =================================================================
// COMPOSANT PRINCIPAL : LISTE DES POKÉMONS
// =================================================================

export default function PokemonListScreen() {
    const { colors } = useTheme();
    const [searchText, setSearchText] = useState('');

    // Filtrage simple pour la démonstration
    const filteredPokemons = useMemo(() => {
        if (!searchText) return mockPokemonList;
        const lowerCaseSearch = searchText.toLowerCase();
        return mockPokemonList.filter(p => 
            p.name_fr.toLowerCase().includes(lowerCaseSearch) || 
            p.id.toString().includes(searchText)
        );
    }, [searchText]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Configure l'en-tête de la page */}
            <Stack.Screen 
                options={{ 
                    title: 'Pokédex', 
                    headerStyle: { backgroundColor: colors.primary },
                    headerTintColor: colors.onPrimary, // Couleur du texte/icône Retour
                }} 
            />
            
            <View style={styles.content}>
                
                {/* Champ de recherche */}
                <TextInput
                    placeholder="Rechercher un Pokémon..."
                    placeholderTextColor={colors.onSurfaceDisabled}
                    value={searchText}
                    onChangeText={setSearchText}
                    style={[styles.searchInput, { 
                        backgroundColor: colors.surface, 
                        color: colors.onSurface,
                        borderColor: colors.outline
                    }]}
                />

                <Text style={[styles.headerText, { color: colors.onBackground }]}>
                    {filteredPokemons.length} Pokémon(s) trouvé(s)
                </Text>

                {/* Grille de Pokémons */}
                <FlatList
                    data={filteredPokemons}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => <PokemonListItem pokemon={item} />}
                    numColumns={2} // Affiche en grille
                    columnWrapperStyle={styles.row}
                    contentContainerStyle={styles.listContent}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 10,
    },
    searchInput: {
        borderRadius: 8,
        padding: 12,
        margin: 10,
        fontSize: 16,
        borderWidth: 1,
    },
    headerText: {
        fontSize: 18,
        fontWeight: 'bold',
        paddingHorizontal: 10,
        marginBottom: 10,
    },
    listContent: {
        paddingBottom: 20,
    },
    row: {
        justifyContent: 'space-around',
        marginBottom: 10,
    }
});

const listStyles = StyleSheet.create({
    itemContainer: {
        width: '45%', // Permet deux colonnes avec un espace
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    idText: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    nameText: {
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    }
});