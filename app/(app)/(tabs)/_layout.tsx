import { Tabs } from 'expo-router';
import { Platform, Text, View, TouchableOpacity, Image } from 'react-native'; 
import { useTheme } from 'react-native-paper'; 
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 

import { CollectionProvider } from '../../../context/PokedexContext'; 
import { useAuth } from '../../../context/AuthContext'; 

// 🚨 IMPORTATION DES IMAGES D'ICÔNES LOCALES (Vérifiez les chemins)
const PokeballIcon = require('../../../assets/icons/pokeball.png'); 
const CollectionIcon = require('../../../assets/icons/cards.png');   
const LogoutImage = require('../../../assets/icons/logout.png');    


export default function TabLayout() {
  const theme = useTheme();
  const { logout } = useAuth(); 
  const insets = useSafeAreaInsets();

  // Composant du bouton de déconnexion
  const LogoutButton = () => (
    <TouchableOpacity onPress={logout} style={{ marginRight: Platform.OS === 'web' ? 15 : 10 }}>
      <Image 
        source={LogoutImage} 
        style={{ 
          tintColor: '#FF5733', 
          width: 24, 
          height: 24,
        }} 
      />
    </TouchableOpacity>
  );

  return (
    <CollectionProvider> 
      <Tabs
        screenOptions={{
          headerShown: true, 
          headerTitleStyle: { color: theme.colors.onSurface },
          headerStyle: { backgroundColor: theme.colors.surface },
          
          tabBarActiveTintColor: theme.colors.primary, 
          tabBarInactiveTintColor: theme.colors.outline, 
          
          tabBarStyle: {
              backgroundColor: 'rgba(30, 30, 30, 0.9)', 
              borderTopWidth: 1,
              borderTopColor: theme.colors.outlineVariant, 
              
              // 🚨 CORRECTION ROBUSTE DE LA TRONCATION
              // Hauteur de base (55) + la marge de la zone de sécurité (insets.bottom)
              height: 55 + insets.bottom, 
              paddingBottom: insets.bottom, 
          },
          tabBarLabelStyle: {
              fontSize: 12,
          },

          headerRight: () => <LogoutButton />, 
        }}
      >
        {/* Onglet 1 : Pokédex */}
        <Tabs.Screen
          name="pokemons"
          options={{
            title: 'Pokédex', 
            tabBarIcon: ({ color, size }) => (
              <Image 
                source={PokeballIcon} 
                style={{ 
                  tintColor: color, 
                  width: size * 1.2, 
                  height: size * 1.2,
                  marginTop: 2
                }} 
              />
            ),
          }}
        />
        
        {/* Onglet 2 : Collection */}
        <Tabs.Screen
          name="collection"
          options={{
            title: 'Collection',
            tabBarIcon: ({ color, size }) => (
              <Image 
                source={CollectionIcon} 
                style={{ 
                  tintColor: color, 
                  width: size * 1.2, 
                  height: size * 1.2,
                  marginTop: 2
                }} 
              />
            ),
          }}
        />
      </Tabs>
    </CollectionProvider>
  );
}