// Fichier : app/[id].tsx

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  FlatList, 
  Modal, 
  Switch,
  Platform,
  StatusBar 
} from 'react-native';
// Import correct de la nouvelle librairie SafeAreaView
import { SafeAreaView } from 'react-native-safe-area-context'; 

import { useLocalSearchParams } from 'expo-router'; 
import { useCollection } from '../../context/PokedexContext'; 
import { cleanPokemonName } from '../../data/card-utils'; 
import { translateTypes } from '../../data/type-mapping'; 

// Importez vos données Pokémon (ajustez le chemin si nécessaire)
const allPokemonsData = require('../../data/pokemon.json'); 

// =================================================================
//                 COMPOSANT MODALE DE CARTE (CardModal)
// =================================================================

const CardModal = ({ card, isVisible, onClose, addCard, removeCard, getCardDetails }) => {
  if (!card) return null;

  const [isReverse, setIsReverse] = useState(false);
  
  useEffect(() => {
    if (isVisible) setIsReverse(false); 
  }, [isVisible]);

  const { type, count, totalCount, simulatedPrice, imageUrl, currentCounts } = useMemo(() => {
      const counts = getCardDetails(card.id);
      const currentType = isReverse ? 'reverse' : 'normal';
      
      return {
          currentCounts: counts,
          type: currentType,
          count: counts[currentType] || 0,
          totalCount: (counts.normal || 0) + (counts.reverse || 0),
          simulatedPrice: card.rarity && card.rarity.includes('Holo') ? 15.50 : 5.00,
          imageUrl: card.image && card.image.large 
                      ? card.image.large 
                      : 'https://placehold.co/300x420/333333/FFFFFF?text=Carte+Manquante',
      };
  }, [card.id, isVisible, isReverse, getCardDetails]); 

  const handleAddCard = useCallback(() => addCard(card.id, type), [addCard, card.id, type]);
  const handleRemoveCard = useCallback(() => {
    // La condition (count > 0) garantit que disabled reçoit un booléen
    if (count > 0) removeCard(card.id, type); 
  }, [removeCard, card.id, type, count]);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible} // Booléen
      onRequestClose={onClose} 
    >
      <View style={modalStyles.centeredView}>
        <View style={modalStyles.modalView}>
          
          <ScrollView 
            contentContainerStyle={modalStyles.scrollContent}
            showsVerticalScrollIndicator={false} // Booléen
          >
            
            <Text style={modalStyles.cardName}>{card.name}</Text>
            
            <Image source={{ uri: imageUrl }} style={modalStyles.largeCardImage} resizeMode="contain" />
            
            <Text style={modalStyles.priceText}>Prix estimé : {simulatedPrice.toFixed(2)} €</Text>
            
            <View style={modalStyles.switchContainer}>
              <Text style={modalStyles.switchLabel}>Carte Reverse : </Text>
              <Switch
                trackColor={{ false: "#767577", true: "#FFCC00" }}
                thumbColor={isReverse ? "#FFFFFF" : "#f4f3f4"}
                onValueChange={setIsReverse}
                value={isReverse} // 🚨 Doit être un BOOLÉEN
              />
            </View>

            <View style={modalStyles.countsDetailContainer}>
              <Text style={modalStyles.countText}>Normal : <Text style={{fontWeight:'bold', color:'white'}}>{currentCounts.normal || 0}</Text></Text>
              <Text style={modalStyles.countText}>Reverse : <Text style={{fontWeight:'bold', color:'white'}}>{currentCounts.reverse || 0}</Text></Text>
              <Text style={[modalStyles.countText, { marginTop:5, color: '#FFCC00' }]}>Total : {totalCount}</Text>
            </View>
            
            <Text style={modalStyles.actionTypeText}>
              Action : **{isReverse ? 'Reverse' : 'Normale'}**
            </Text>
            
            {/* BOUTONS d'action */}
            <View style={modalStyles.actionButtonsRow}>
                <TouchableOpacity style={[modalStyles.actionButton, modalStyles.addButtonColor]} onPress={handleAddCard}>
                  <Text style={modalStyles.buttonText}>Ajouter</Text>
                </TouchableOpacity>
                
                <View style={{width: 10}} /> 

                <TouchableOpacity 
                  style={[modalStyles.actionButton, modalStyles.removeButtonColor, count === 0 && {opacity: 0.5}]} 
                  onPress={handleRemoveCard} 
                  disabled={count === 0} // 🚨 Doit être un BOOLÉEN (count === 0)
                >
                  <Text style={modalStyles.buttonText}>Retirer</Text>
                </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={modalStyles.closeButton} onPress={onClose}>
              <Text style={modalStyles.closeButtonText}>Fermer</Text>
            </TouchableOpacity>

          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};


// =================================================================
//                 COMPOSANT D'UNE CARTE DANS LA GRILLE (CardItem)
// =================================================================

const CardItem = ({ card, openModal, totalCount }) => {
  const imageUrl = card.image && card.image.small ? card.image.small : 'https://placehold.co/150x210/333333/FFFFFF?text=Carte';
  const count = totalCount || 0;
  const isCollected = count > 0;
  const simulatedPrice = card.rarity && card.rarity.includes('Holo') ? 15.50 : 5.00;

  return (
    <TouchableOpacity style={styles.cardContainer} onPress={() => openModal(card)}>
      <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="contain" />
      <View style={styles.cardInfo}>
        <Text style={styles.cardName} numberOfLines={1}>{card.name}</Text>
        <Text style={styles.cardPrice}>~{simulatedPrice.toFixed(2)} €</Text> 
        <Text style={[styles.cardCount, isCollected ? styles.collectedCount : {}]}>
            {isCollected ? `x${count} Possédé(s)` : 'Non possédé'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};


// =================================================================
//                 COMPOSANT PRINCIPAL (DÉTAILS)
// =================================================================

export default function PokemonDetailScreen() {
  const { id } = useLocalSearchParams();
  const pokemonId = parseInt(id, 10);
  
  const { addCard, removeCard, ALL_CARDS_RAW, getTotalCardCount, getCardDetails } = useCollection();
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);

  const openModal = useCallback((card) => { setSelectedCard(card); setModalVisible(true); }, []);
  const closeModal = useCallback(() => { setModalVisible(false); setSelectedCard(null); }, []);
  
  const pokemon = useMemo(() => allPokemonsData.find(p => p.id === pokemonId), [pokemonId]);

  if (!pokemon) { return <View style={styles.container}><Text style={styles.errorText}>Pokémon non trouvé.</Text></View>; }

  const formattedId = pokemon.id.toString().padStart(3, '0');
  const translatedTypes = translateTypes(pokemon.types);
  const baseName = pokemon.name_fr; 
  const possibleCards = ALL_CARDS_RAW.filter(card => cleanPokemonName(card.name) === baseName);

  return (
    <SafeAreaView style={styles.container}>
      
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerInfo}>
          <Text style={styles.pokemonName}>{pokemon.name_fr}</Text>
          <Text style={styles.pokemonNumber}>N°{formattedId}</Text>
        </View>
        <Image source={{ uri: pokemon.image }} style={styles.pokemonArtwork} resizeMode="contain" />
        
        <View style={styles.typesContainer}>
          {translatedTypes.map((type, index) => (
            <Text key={index} style={styles.typeTag}>{type}</Text>
          ))}
        </View>
        
        <View style={styles.detailsBox}>
            <Text style={styles.detailsTitle}>Infos</Text>
            <Text style={styles.detailsText}>Nom anglais: {pokemon.name_en}</Text>
        </View>

        <Text style={styles.collectionHeader}>Cartes disponibles ({possibleCards.length})</Text>
        
        {possibleCards.length > 0 ? (
          <FlatList
            data={possibleCards}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <CardItem card={item} openModal={openModal} totalCount={getTotalCardCount(item.id)} />
            )}
            numColumns={2}
            columnWrapperStyle={styles.cardRow}
            scrollEnabled={false} // Booléen
          />
        ) : (
          <Text style={styles.noCardsText}>Aucune carte disponible.</Text>
        )}
      </ScrollView>

      <CardModal 
        card={selectedCard}
        isVisible={modalVisible}
        onClose={closeModal}
        addCard={addCard}
        removeCard={removeCard}
        getCardDetails={getCardDetails} 
      />
    </SafeAreaView>
  );
}


// =================================================================
//                 STYLES GÉNERAUX
// =================================================================

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1E1E1E' }, 
    content: { padding: 20, alignItems: 'center' },
    headerInfo: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 10 },
    pokemonName: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', marginRight: 10 },
    pokemonNumber: { fontSize: 20, color: '#FFCC00', fontWeight: 'bold' },
    pokemonArtwork: { width: 200, height: 200, marginVertical: 15 },
    typesContainer: { flexDirection: 'row', marginVertical: 10 },
    typeTag: { backgroundColor: '#FFCC00', color: '#000000', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15, fontWeight: 'bold', marginHorizontal: 5, fontSize: 14 },
    detailsBox: { marginTop: 20, width: '100%', padding: 15, backgroundColor: '#333333', borderRadius: 10, marginBottom: 20 },
    detailsTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 5 },
    detailsText: { fontSize: 16, color: '#CCCCCC' },
    errorText: { color: '#FF4444', fontSize: 18, textAlign: 'center', marginTop: 50 },
    collectionHeader: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF', marginTop: 20, marginBottom: 15, alignSelf: 'flex-start' },
    noCardsText: { color: '#AAAAAA', fontSize: 16, marginTop: 10 },
    cardRow: { justifyContent: 'space-between', width: '100%', marginBottom: 10 },
    cardContainer: { width: '48%', backgroundColor: '#333333', borderRadius: 10, padding: 10, alignItems: 'center', marginBottom: 10 },
    cardImage: { width: '100%', height: 120, resizeMode: 'contain' },
    cardInfo: { marginTop: 5, width: '100%', alignItems: 'center' },
    cardName: { color: '#FFFFFF', fontSize: 13, textAlign: 'center', marginBottom: 2 },
    cardPrice: { fontSize: 12, color: '#00BFFF', fontWeight: '600', marginBottom: 5 },
    cardCount: { fontSize: 11, color: '#AAA', fontWeight: 'bold' },
    collectedCount: { color: '#00FF00' },
});

// =================================================================
//                 STYLES MODALES
// =================================================================

const modalStyles = StyleSheet.create({
  centeredView: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0, 0, 0, 0.9)', 
  },
  modalView: { 
    width: '90%', 
    backgroundColor: '#222', 
    borderRadius: 20, 
    paddingVertical: 20, 
    paddingHorizontal: 5,
    alignItems: 'center', 
    shadowColor: '#000', 
    elevation: 5,
    maxHeight: '85%', 
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingBottom: 20, 
  },
  largeCardImage: { 
    width: '100%', 
    height: 280, 
    resizeMode: 'contain', 
    marginBottom: 10 
  },
  cardName: { fontSize: 22, fontWeight: 'bold', color: '#FFCC00', marginBottom: 5, textAlign: 'center' },
  priceText: { fontSize: 18, fontWeight: 'bold', color: '#00BFFF', marginBottom: 15 },
  switchContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, backgroundColor: '#333', padding: 10, borderRadius: 8, width: '100%', justifyContent: 'space-between' },
  switchLabel: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  countsDetailContainer: { marginBottom: 20, padding: 10, backgroundColor: '#333', borderRadius: 8, width: '100%', alignItems: 'flex-start' },
  countText: { fontSize: 15, color: '#CCC', marginBottom: 2 },
  actionTypeText: { color: '#FFF', fontSize: 14, marginBottom: 10, fontWeight: '600', alignSelf:'center' },
  actionButtonsRow: { flexDirection: 'row', width: '100%', marginBottom: 15, height: 50 },
  actionButton: { flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  addButtonColor: { backgroundColor: '#007ACC' },
  removeButtonColor: { backgroundColor: '#CC0000' },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  closeButton: { backgroundColor: '#444', padding: 12, borderRadius: 10, width: '100%', alignItems: 'center' },
  closeButtonText: { color: '#CCC', fontWeight: 'bold', fontSize: 16 },
});