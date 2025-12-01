import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, TouchableOpacity, SafeAreaView, Platform, Image, Modal, Alert } from 'react-native';
import { useCollection, PLACEHOLDER_IMAGE_URL } from '../../../context/PokedexContext'; 

const { width } = Dimensions.get('window');

// MAINTIEN À 3 COLONNES POUR LES CARTES TCG
const NUM_COLUMNS_TCG = 3;
const TCG_CARD_GRID_ITEM_SIZE = (width - 50 - (10 * (NUM_COLUMNS_TCG - 1))) / NUM_COLUMNS_TCG; 

// --- Composant d'une case dans la grille de COLLECTION ---
const CardGridItem = React.memo(({ item, onPress }) => {
    const smallImageSource = { uri: item.image?.small || PLACEHOLDER_IMAGE_URL };
    
    return (
        <TouchableOpacity 
            style={styles.tcgCardGridItem}
            onPress={() => onPress(item)}
        >
            <Image 
                source={smallImageSource} 
                style={styles.tcgCardImage} 
                resizeMode="contain"
            />
            <View style={styles.tcgCardCountBadge}>
                 <Text style={styles.tcgCardCountText}>{item.count}</Text> 
            </View>
            <Text style={styles.tcgCardSetInfo} numberOfLines={1}>
                {item.set} (N°{item.localId})
            </Text>
            <Text style={styles.tcgCardName} numberOfLines={1}>
                {item.name}
            </Text>
        </TouchableOpacity>
    );
});

// --- Modal de Détails de la Carte ---
const CardDetailModal = ({ card, onClose, allOwnedCards, removeCard }) => {
    if (!card) return null;

    const currentDetails = allOwnedCards[card.id] || { normal: 0, reverse: 0 };
    const currentCount = currentDetails.normal + currentDetails.reverse;

    const handleRemove = (type) => {
        if (currentDetails[type] > 0) {
            removeCard(card.id, type);
            Alert.alert("Succès", `Un exemplaire en version ${type} de ${card.name} a été supprimé.`, [
                { text: "OK", onPress: onClose }
            ]); 
        } else {
            Alert.alert("Erreur", `Aucun exemplaire en version ${type} à supprimer.`);
        }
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
                    <TouchableOpacity style={styles.cardModalCloseButton} onPress={onClose}>
                        <Text style={styles.cardModalCloseText}>×</Text> 
                    </TouchableOpacity>

                    <Image 
                        source={{ uri: card.image?.large || PLACEHOLDER_IMAGE_URL }} 
                        style={styles.cardModalImage} 
                        resizeMode="contain"
                    />

                    <Text style={styles.cardModalTitle} numberOfLines={2}>{card.name}</Text>
                    <Text style={styles.cardModalSetInfo}>
                        Set: {card.set} | N°: {card.localId}
                    </Text>
                    <Text style={styles.cardModalCount}>
                         Total Possédé : **{currentCount}**
                    </Text>
                    
                    <View style={styles.modalActionButtons}>
                        
                        {/* Bouton de Suppression Normale */}
                        <TouchableOpacity 
                            style={[styles.cardModalButton, styles.cardModalRemoveButton, currentDetails.normal === 0 && { opacity: 0.5 }]} 
                            onPress={() => handleRemove('normal')}
                            disabled={currentDetails.normal === 0}
                        >
                            <Text style={styles.cardModalButtonText}>Supprimer Normale ({currentDetails.normal})</Text>
                        </TouchableOpacity>

                        {/* Bouton de Suppression Reverse */}
                        <TouchableOpacity 
                            style={[styles.cardModalButton, styles.cardModalRemoveButton, currentDetails.reverse === 0 && { opacity: 0.5 }]} 
                            onPress={() => handleRemove('reverse')}
                            disabled={currentDetails.reverse === 0}
                        >
                            <Text style={styles.cardModalButtonText}>Supprimer Reverse ({currentDetails.reverse})</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};


// --- Composant Principal de l'écran Collection ---
export default function CollectionScreen() {
    // allOwnedCardsList est déjà la liste pré-filtrée par le Context
    // allOwnedCards est l'objet collection brut pour la modal
    const { collection: allOwnedCards, allOwnedCardsList, removeCard } = useCollection();
    const [selectedCard, setSelectedCard] = useState(null);

    // 🚨 Logique de Tri par Pokédex (utilise la liste fournie par le Context)
    const sortedCards = useMemo(() => {
        const list = [...allOwnedCardsList];
        
        // 1. Tri principal : par ID de Pokémon (Numéro de Pokédex)
        list.sort((a, b) => {
            // Conversion en entier pour un tri numérique correct
            const idA = parseInt(a.pokemonId);
            const idB = parseInt(b.pokemonId);
            
            if (idA !== idB) {
                return idA - idB; // Tri par numéro de Pokédex croissant
            }
            
            // 2. Tri secondaire par ID local dans le set (pour l'ordre des cartes dans un même Pokédex ID)
            const localIdA = parseInt(a.localId);
            const localIdB = parseInt(b.localId);
            return localIdA - localIdB;
        });

        return list;
    }, [allOwnedCardsList]);
    

    const handleOpenDetails = (card) => {
        setSelectedCard(card);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <Text style={styles.title}>Ma Collection TCG</Text>
                
                <FlatList
                    data={sortedCards}
                    renderItem={({ item }) => (
                        <CardGridItem 
                            item={item} 
                            onPress={handleOpenDetails} 
                        />
                    )} 
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.tcgListContent}
                    numColumns={NUM_COLUMNS_TCG}
                    columnWrapperStyle={styles.tcgRow}
                    ListEmptyComponent={() => <Text style={styles.emptyListText}>Votre collection est vide. Ajoutez des cartes depuis le Pokédex !</Text>}
                />
            </View>
            
            {/* Utilisation du CardDetailModal pour la suppression */}
            <CardDetailModal 
                card={selectedCard}
                onClose={() => setSelectedCard(null)}
                allOwnedCards={allOwnedCards} // Passe l'objet 'collection' brut
                removeCard={removeCard}
            />
        </SafeAreaView>
    );
}

// --- Styles ---
const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#1E1E1E', paddingTop: Platform.OS === 'android' ? 25 : 0 },
    container: { flex: 1, paddingHorizontal: 10, paddingTop: 10 },
    title: { 
        fontSize: 24, 
        fontWeight: 'bold', 
        color: '#FFCC00', 
        marginBottom: 15, 
        textAlign: 'center' 
    },
    emptyListText: { color: '#AAA', textAlign: 'center', marginTop: 50, fontSize: 16 },

    // --- GRILLE TCG ---
    tcgListContent: { paddingBottom: 20 },
    tcgRow: { justifyContent: 'space-around', marginBottom: 10 },
    tcgCardGridItem: {
        width: TCG_CARD_GRID_ITEM_SIZE, 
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
    tcgCardCountBadge: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: '#FF5733',
        borderRadius: 15,
        paddingHorizontal: 8,
        paddingVertical: 4,
        zIndex: 10,
    },
    tcgCardCountText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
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

    // --- MODAL DE DÉTAILS DE CARTE ---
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
    modalActionButtons: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        gap: 10,
    },
    cardModalButton: {
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    cardModalRemoveButton: {
        backgroundColor: '#FF5733', 
    },
    cardModalButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});