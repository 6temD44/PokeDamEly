import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';

export default function CollectionScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Configure l'en-tête de la page */}
      <Stack.Screen 
        options={{ 
          title: 'Ma Collection', 
          headerStyle: { backgroundColor: '#000000' },
          headerTintColor: '#007ACC', // Couleur du texte/icône Retour
        }} 
      />
      <View style={styles.content}>
        <Text style={styles.text}>Ma Collection de Cartes</Text>
        <Text style={styles.subText}>C'est ici que nous verrons toutes les cartes possédées.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007ACC',
    marginBottom: 10,
  },
  subText: {
    color: '#FFFFFF',
  }
});