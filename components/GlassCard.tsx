// Fichier : components/GlassCard.tsx

import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from 'react-native-paper';

// Ce composant prend le contenu et l'affiche avec l'effet de verre
export default function GlassCard({ title, children }) {
    const theme = useTheme();
    
    // Déterminer la teinte de flou basée sur le thème sombre/clair
    const blurTint = theme.dark ? 'dark' : 'light'; 

    return (
        <View style={styles.cardWrapper}>
            {/* Le BlurView crée le flou gaussien */}
            <BlurView 
                intensity={40} // Intensité modérée pour un look élégant
                tint={blurTint} 
                style={styles.blurContainer}
            >
                {/* L'ombre et la bordure donnent l'effet de "verre flottant" */}
                <View style={styles.contentContainer}>
                    <Text style={[styles.title, { color: theme.colors.primary }]}>{title}</Text>
                    {children}
                </View>
            </BlurView>
        </View>
    );
}

const styles = StyleSheet.create({
    cardWrapper: {
        width: '100%',
        marginVertical: 15,
        borderRadius: 15,
        overflow: 'hidden', // IMPORTANT: Assure que le flou est coupé aux bords arrondis
        // Ombre légère pour donner l'impression qu'il flotte
        elevation: 5, 
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    blurContainer: {
        flex: 1,
        // Bordure blanche très fine pour l'effet de verre
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)', 
        borderRadius: 15,
    },
    contentContainer: {
        padding: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
    },
});