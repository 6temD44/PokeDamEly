import React, { useState, useMemo, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, SafeAreaView, Platform, Image, ScrollView, Modal, Alert, Dimensions } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../../firebaseConfig'; 
import { PLACEHOLDER_IMAGE_URL, useCollection } from '../../../context/PokedexContext'; 

// --- Configuration et Utilitaires ---
const { width } = Dimensions.get('window');

const NUM_COLUMNS_POKEMON = 4; 
const POKEMON_GRID_ITEM_SIZE = (width - 40 - (10 * (NUM_COLUMNS_POKEMON - 1))) / NUM_COLUMNS_POKEMON; 

const NUM_COLUMNS_TCG = 3;
const TCG_CARD_GRID_ITEM_SIZE = (width - 50 - (10 * (NUM_COLUMNS_TCG - 1))) / NUM_COLUMNS_TCG; 

const typeTranslations = {
    'grass': 'Plante', 'fire': 'Feu', 'water': 'Eau', 'poison': 'Poison', 
    'flying': 'Vol', 'bug': 'Insecte', 'normal': 'Normal', 'electric': 'Électrik',
    'ground': 'Sol', 'fairy': 'Fée', 'fighting': 'Combat', 'psychic': 'Psy',
    'rock': 'Roche', 'steel': 'Acier', 'ice': 'Glace', 'ghost': 'Spectre', 
    'dragon': 'Dragon', 'Ténèbres': 'dark'
};

const handleSignOut = async () => { 
    try { await signOut(auth); } catch (error) { console.error("Erreur de déconnexion", error); }
};

// --- Composant principal ---
export default function PokemonsScreen() {
    const { 
        ALL_POKEMONS_RAW, 
        getCardsByPokemonId, 
        addCard, 
        removeCard, 
        getTotalCardCount, 
        getCardDetails, 
        isLoading,
        getPokemonDataById 
    } = useCollection();
    
    // --- États pour la gestion de l'affichage ---
    const [searchText, setSearchText] = useState('');
    const [selectedPokemonId, setSelectedPokemonId] = useState(null); 
    const [selectedCardDetail, setSelectedCardDetail] = useState(null); 
    
    // PERSISTANCE DE LA POSITION DE DÉFILEMENT
    const listRef = useRef(null);
    const [scrollOffset, setScrollOffset] = useState(0);

    const handleOpenDetails = (id) => {
        setSelectedPokemonId(id);
    };

    const handleCloseDetails = () => {
        setSelectedPokemonId(null);
        requestAnimationFrame(() => {
            if (listRef.current) {
                listRef.current.scrollToOffset({ offset: scrollOffset, animated: false });
            }
        });
    };
    
    useEffect(() => {
        if (!isLoading && ALL_POKEMONS_RAW && ALL_POKEMONS_RAW.length > 0) {
            setSearchText('');
        }
    }, [isLoading, ALL_POKEMONS_RAW]);


    // --- Filtrage et Tri de la grille Pokémon (par ID Numérique) ---
    const filteredPokemons = useMemo(() => {
        if (isLoading || !ALL_POKEMONS_RAW || ALL_POKEMONS_RAW.length === 0) return [];
        
        const lowerCaseSearch = searchText.toLowerCase().trim();
        
        if (!lowerCaseSearch) {
            return ALL_POKEMONS_RAW.sort((a, b) => parseInt(a.id) - parseInt(b.id)); 
        }
        
        const results = ALL_POKEMONS_RAW.filter(p => 
            p.name_fr.toLowerCase().includes(lowerCaseSearch) ||
            p.name_en.toLowerCase().includes(lowerCaseSearch) ||
            String(p.id).includes(lowerCaseSearch)
        );

        return results.sort((a, b) => parseInt(a.id) - parseInt(b.id));  
    }, [searchText, ALL_POKEMONS_RAW, isLoading]);


    // --- Composant d'une case dans la grille POKÉMON ---
    const PokemonGridItem = React.memo(({ item }) => {
        
        return (
            <TouchableOpacity 
                style={styles.pokemonGridItem} 
                onPress={() => handleOpenDetails(item.id)}
            >
                <Image 
                    source={{ uri: item.image }} 
                    style={styles.pokemonCardImage} 
                    resizeMode="contain" 
                />
                <Text style={styles.pokemonCardId}>N°{item.id}</Text>
                <Text style={styles.pokemonCardName} numberOfLines={1}>{item.name_fr}</Text>
            </TouchableOpacity>
        );
    });


    // ----------------------------------------------------
    // Modal de Détails de la Carte 
    // ----------------------------------------------------
    const CardDetailModal = ({ card, onClose }) => {
        if (!card) return null;

        const { 
            getTotalCardCount, 
            getCardDetails, 
            addCard, 
            removeCard
        } = useCollection();

        const [selectedType, setSelectedType] = useState('normal'); 
        const largeImageURL = card.image?.large || PLACEHOLDER_IMAGE_URL;
        const currentCount = getTotalCardCount(card.id);
        const cardName = card.name;

        const handleAdd = () => {
            const type = selectedType;
            if (currentCount > 0) {
                 Alert.alert(
                    "Carte déjà possédée",
                    `Vous avez ${currentCount} exemplaires de ${cardName}. Voulez-vous l'ajouter en plus ou remplacer cette version ?`,
                    [
                        {
                            text: "Ajouter en Plus (+1)",
                            onPress: () => { 
                                addCard(card.id, type); 
                                Alert.alert("Succès", `+1 ${cardName} ajouté en version ${type}.`); 
                            },
                        },
                         {
                            text: "Remplacer (Ramener à 1)",
                            onPress: () => {
                                const details = getCardDetails(card.id);
                                for (let i = 0; i < details.normal; i++) removeCard(card.id, 'normal');
                                for (let i = 0; i < details.reverse; i++) removeCard(card.id, 'reverse');
                                addCard(card.id, type);
                                Alert.alert("Succès", `${cardName} a été remplacée par une version ${type}.`);
                            },
                        },
                        { text: "Annuler", style: "cancel" },
                    ]
                );
            } else {
                addCard(card.id, type);
                Alert.alert("Succès", `${cardName} ajouté à votre collection !`);
                onClose(); 
            }
        };

        const handleRemove = () => {
            const typeToRemove = selectedType;
            const details = getCardDetails(card.id);
            const countOfType = details[typeToRemove] || 0;

            if (countOfType > 0) {
                removeCard(card.id, typeToRemove);
                Alert.alert("Succès", `Un exemplaire en version ${typeToRemove} de ${cardName} a été supprimé.`);
            } else {
                Alert.alert("Erreur", `Aucun exemplaire en version ${typeToRemove} à supprimer.`);
            }
            onClose(); 
            setSelectedPokemonId(card.pokemonId); // Réouverture pour rafraichir
        };


        return (
            <Modal
                visible={!!card}
                transparent={true}
                onRequestClose={onClose}
                animationType="fade"
            >
                <View style={styles.modalBackground}>
                    <View style={styles.cardModalContent}>
                        
                        {/* 🚨 Correction du Carré/Croix */}
                        <TouchableOpacity style={styles.cardModalCloseButton} onPress={onClose}>
                            <Text style={styles.cardModalCloseText}>×</Text> 
                        </TouchableOpacity>

                        <Image 
                            source={{ uri: largeImageURL }} 
                            style={styles.cardModalImage} 
                            resizeMode="contain"
                        />

                        <Text style={styles.cardModalTitle} numberOfLines={2}>{cardName}</Text>
                        <Text style={styles.cardModalSetInfo}>
                            Set: {card.set} | N°: {card.localId}
                        </Text>
                        <Text style={styles.cardModalCount}>
                             Vous possédez : {currentCount}
                        </Text>
                        
                        <View style={styles.typeSelectorContainer}>
                            <Text style={styles.typeSelectorLabel}>Type d'opération :</Text>
                            <TouchableOpacity 
                                style={[styles.typeOption, selectedType === 'normal' && styles.typeOptionSelected]}
                                onPress={() => setSelectedType('normal')}
                            >
                                <Text style={styles.typeOptionText}>Normale</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.typeOption, selectedType === 'reverse' && styles.typeOptionSelected]}
                                onPress={() => setSelectedType('reverse')}
                            >
                                <Text style={styles.typeOptionText}>Reverse</Text>
                            </TouchableOpacity>
                        </View>
                        
                        {/* Boutons d'action */}
                        <View style={styles.modalActionButtons}>
                            <TouchableOpacity style={[styles.cardModalButton, styles.cardModalAddButton]} onPress={handleAdd}>
                                <Text style={styles.cardModalButtonText}>Ajouter (+1)</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={[styles.cardModalButton, styles.cardModalRemoveButton]} onPress={handleRemove}>
                                <Text style={styles.cardModalButtonText}>Supprimer (-1)</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        );
    };


    // ----------------------------------------------------
    // Vue de Détails du Pokémon
    // ----------------------------------------------------

    const PokemonDetailView = ({ pokemonId }) => {
        const pokemonData = getPokemonDataById(pokemonId);
        const cardsList = getCardsByPokemonId(pokemonId); 
        
        const { getTotalCardCount } = useCollection();

        if (!pokemonData) return <Text style={styles.loadingText}>Pokémon non trouvé.</Text>;

        // --- Composant d'une carte TCG dans la GRILLE de DÉTAILS ---
        const CardGridItem = React.memo(({ item }) => {
            const count = getTotalCardCount(item.id); 
            const smallImageSource = { uri: item.image?.small || PLACEHOLDER_IMAGE_URL };
            
            return (
                <TouchableOpacity 
                    style={styles.tcgCardGridItem}
                    onPress={() => setSelectedCardDetail(item)} // Ouvre le modal de détail de la carte
                >
                    <Image 
                        source={smallImageSource} 
                        style={styles.tcgCardImage} 
                        resizeMode="contain"
                        onError={(e) => { 
                             if (smallImageSource.uri !== PLACEHOLDER_IMAGE_URL) {
                                e.target.setNativeProps({ source: [{ uri: PLACEHOLDER_IMAGE_URL }] });
                            }
                        }}
                    />

                    {/* NOM DU SET ET NUMÉRO DE CARTE */}
                    <Text style={styles.tcgCardSetInfo} numberOfLines={1}>
                        {item.set} (N°{item.localId})
                    </Text>
                    <Text style={styles.tcgCardName} numberOfLines={1}>
                        {item.name}
                    </Text>
                    
                    <View style={styles.tcgCardActions}>
                        <Text style={[styles.tcgTotalCountText, count > 0 && styles.tcgTotalCountActive]} numberOfLines={1}>
                            {count}
                        </Text>
                    </View>
                </TouchableOpacity>
            );
        });
        
        return (
            <View style={{ flex: 1 }}> 
                <TouchableOpacity style={styles.closeButton} onPress={handleCloseDetails}>
                    <Text style={{ fontSize: 28, color: '#FF5733', marginRight: 5 }}>X</Text>
                    <Text style={styles.closeButtonText}>Fermer</Text>
                </TouchableOpacity>

                <ScrollView contentContainerStyle={styles.detailScrollContainer}>
                    
                    {/* --- BLOC D'EN-TÊTE POKÉMON --- */}
                    <View style={styles.detailHeader}>
                        <Image source={{ uri: pokemonData.image }} style={styles.detailArtwork} />
                        <View style={styles.detailHeaderInfo}>
                            <Text style={styles.detailName}>N°{pokemonId} - {pokemonData.name_fr}</Text>
                            <Text style={styles.detailNameEn}>{pokemonData.name_en}</Text>
                            <View style={styles.typesContainer}>
                                {pokemonData.types.map(type => (
                                    <View key={type} style={styles.typeBadge}>
                                        <Text style={styles.typeText}>{typeTranslations[type] || type.toUpperCase()}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </View>
                    
                    <Text style={styles.sectionTitle}>Toutes les Cartes TCG disponibles ({cardsList.length})</Text>

                    {/* GRILLE TCG (Fluidité) */}
                    <View style={styles.tcgGridContainer}> 
                        {cardsList.length === 0 ? (
                            <Text style={styles.emptyListText}>Aucune carte TCG détaillée trouvée pour ce Pokémon.</Text>
                        ) : (
                            cardsList.map(item => (
                                <CardGridItem key={item.id} item={item} />
                            ))
                        )}
                    </View>

                </ScrollView>
            </View>
        );
    };

    // ----------------------------------------------------
    // Rendu principal
    // ----------------------------------------------------

    return (
        <SafeAreaView style={styles.safeArea}>
            
            {selectedPokemonId ? (
                // Rend la vue de Détail
                <PokemonDetailView pokemonId={selectedPokemonId} />
            ) : (
                // Rend la Grille Principale
                <View style={styles.container}>
                    
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Chercher un Pokémon..."
                        placeholderTextColor="#999"
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                    
                    <FlatList
                        ref={listRef} 
                        key="pokemon-list-key"
                        data={filteredPokemons}
                        renderItem={({ item }) => <PokemonGridItem item={item} />} 
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.pokemonListContent}
                        style={{ flex: 1 }}
                        numColumns={NUM_COLUMNS_POKEMON}
                        columnWrapperStyle={styles.pokemonRow}
                        ListEmptyComponent={() => <Text style={styles.emptyListText}>Aucun Pokémon trouvé.</Text>}
                        onScroll={(e) => setScrollOffset(e.nativeEvent.contentOffset.y)} 
                        scrollEventThrottle={16}
                    />
                </View>
            )}
            
             {/* --- Modal de Détails de la Carte --- */}
            <CardDetailModal 
                card={selectedCardDetail}
                onClose={() => setSelectedCardDetail(null)}
            />
        </SafeAreaView>
    );
}

// --- Styles pour toutes les vues ---
const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#1E1E1E', paddingTop: Platform.OS === 'android' ? 25 : 0 },
    container: { flex: 1, paddingHorizontal: 10, paddingTop: 10 },
    
    searchInput: { 
        backgroundColor: '#333', 
        color: '#FFF', 
        padding: 12, 
        borderRadius: 8, 
        marginBottom: 15, 
        fontSize: 16, 
        borderColor: '#555', 
        borderWidth: 1 
    },
    emptyListText: { color: '#AAA', textAlign: 'center', marginTop: 50, fontSize: 16 },

    // --- Styles pour la GRILLE POKÉMON ---
    pokemonListContent: { paddingBottom: 20 },
    pokemonRow: { justifyContent: 'space-between', marginBottom: 10 },
    pokemonGridItem: { 
        width: POKEMON_GRID_ITEM_SIZE, 
        height: POKEMON_GRID_ITEM_SIZE * 1.25, 
        margin: 5, padding: 5, 
        backgroundColor: '#2A2A2A', 
        borderRadius: 8, 
        alignItems: 'center',
    },
    pokemonCardImage: { 
        width: '100%', 
        // 🚨 Hauteur augmentée pour accommoder les Pokémon sans coupe
        height: '75%', 
        borderRadius: 4, 
        backgroundColor: '#333',
    }, 
    pokemonCardId: { fontSize: 10, color: '#999', marginTop: 3 }, 
    pokemonCardName: { 
        fontSize: 12, 
        fontWeight: 'bold', 
        color: '#FFF', 
        textAlign: 'center', 
        marginTop: 2,
        marginBottom: 0, 
    },

    // --- Styles pour la GRILLE TCG ---
    tcgGridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-around', 
        paddingHorizontal: 5,
        marginBottom: 20,
    },
    tcgCardGridItem: {
        width: TCG_CARD_GRID_ITEM_SIZE, 
        // 🚨 Hauteur augmentée à 2.4
        height: TCG_CARD_GRID_ITEM_SIZE * 2.4, 
        margin: 5, padding: 5, 
        backgroundColor: '#3A3A3A', 
        borderRadius: 8, 
        alignItems: 'center',
    },
    tcgCardImage: { 
        width: '90%', 
        aspectRatio: 1 / 1.4, 
        borderRadius: 4, 
        backgroundColor: '#444' ,
    }, 
    tcgCardSetInfo: { 
        fontSize: 10, 
        color: '#FFCC00', 
        fontWeight: 'bold', 
        marginTop: 5, 
        textAlign: 'center' 
    },
    tcgCardName: { 
        fontSize: 12, 
        color: '#FFF', 
        textAlign: 'center', 
        marginTop: 2, 
        marginBottom: 5 
    },
    tcgCardActions: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        width: '100%', 
        marginTop: 'auto' 
    },
    tcgTotalCountText: { 
        fontSize: 14, 
        color: '#777', 
        fontWeight: 'bold' 
    },
    tcgTotalCountActive: { 
        color: '#FFCC00', 
        fontWeight: 'bold' 
    },
    // --- Styles du MODAL DE DÉTAILS DE CARTE ---
    modalBackground: { 
        flex: 1, 
        backgroundColor: 'rgba(0,0,0,0.8)', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    cardModalContent: {
        width: '85%', 
        backgroundColor: '#1E1E1E', 
        borderRadius: 15, 
        padding: 20, 
        alignItems: 'center' 
    },
    cardModalCloseButton: { 
        position: 'absolute', 
        top: 10, 
        right: 10, 
        zIndex: 10,
        width: 40, 
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    // 🚨 Nouveau style pour la croix de fermeture
    cardModalCloseText: { 
        fontSize: 35, 
        color: '#FF5733', 
        fontWeight: 'bold',
        lineHeight: 35, 
    },
    cardModalImage: { 
        width: '100%', 
        height: 300, 
        borderRadius: 10, 
        marginBottom: 15 
    },
    cardModalTitle: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: '#FFF', 
        marginBottom: 5, 
        textAlign: 'center' 
    },
    cardModalSetInfo: { 
        fontSize: 14, 
        color: '#FFCC00', 
        marginBottom: 10 
    },
    cardModalCount: {
        fontSize: 14, 
        color: '#999', 
        marginBottom: 15
    },
    typeSelectorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        width: '100%',
    },
    typeSelectorLabel: {
        color: '#FFF',
        marginRight: 10,
        fontSize: 16,
    },
    typeOption: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20,
        marginHorizontal: 5,
        backgroundColor: '#333',
        borderWidth: 2,
        borderColor: '#333',
    },
    typeOptionSelected: {
        borderColor: '#FFCC00',
        backgroundColor: '#444',
    },
    typeOptionText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    modalActionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    cardModalButton: {
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 8,
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 5,
    },
    cardModalAddButton: {
        backgroundColor: '#4CAF50', 
    },
    cardModalRemoveButton: {
        backgroundColor: '#FF5733', 
    },
    cardModalButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // Styles pour la vue détail du pokémon (inclus pour la complétude)
    closeButton: { alignSelf: 'flex-start', marginHorizontal: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
    closeButtonText: { color: '#FF5733', marginLeft: 5, fontWeight: 'bold', fontSize: 16 },
    detailScrollContainer: { paddingBottom: 50, paddingHorizontal: 10 },
    detailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, backgroundColor: '#2A2A2A', borderRadius: 10, padding: 15 },
    detailArtwork: { width: 100, height: 100, borderRadius: 50, marginRight: 15, backgroundColor: '#333', borderColor: '#FFCC00', borderWidth: 2 },
    detailHeaderInfo: { flex: 1 },
    detailName: { fontSize: 22, fontWeight: 'bold', color: '#FFCC00' },
    detailNameEn: { fontSize: 16, color: '#AAA' },
    typesContainer: { flexDirection: 'row', marginTop: 5 },
    typeBadge: { backgroundColor: '#4A4A4A', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginRight: 5 },
    typeText: { color: '#FFF', fontSize: 10 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF', marginVertical: 15, alignSelf: 'flex-start', marginLeft: 5 },
    loadingText: { color: '#FFF', textAlign: 'center', marginTop: 50, fontSize: 16 },
});