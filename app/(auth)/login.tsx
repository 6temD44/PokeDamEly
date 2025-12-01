import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { TextInput, Button, Text, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext'; // 🚨 CORRECTION DU CHEMIN
import { router } from 'expo-router'; // Import essentiel pour la navigation

export default function LoginScreen() {
    const { login, isLoading: isAuthLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    const handleLogin = async () => {
        setError(null);
        if (!email || !password) {
            setError("Veuillez remplir tous les champs.");
            return;
        }

        try {
            await login(email, password);
            
            // 🛑 CORRECTION ESSENTIELLE: 
            // Bien que le RootLayout doive rediriger, forcer un 'replace' 
            // garantit que la pile de navigation est nettoyée et que 
            // la redirection vers la page principale est immédiate.
            router.replace('/(app)/');

        } catch (err) {
            console.error("Erreur de connexion:", err);
            // Affichage d'un message d'erreur clair
            const errorMessage = err.message.includes('auth/invalid-credential') 
                                ? "Identifiants invalides ou utilisateur non trouvé." 
                                : err.message;
            setError(errorMessage);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Connexion au Pokédex</Text>

                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    style={styles.input}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
                
                <TextInput
                    label="Mot de passe"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    style={styles.input}
                />

                {error && <Text style={styles.errorText}>{error}</Text>}

                <Button
                    mode="contained"
                    onPress={handleLogin}
                    loading={isAuthLoading}
                    disabled={isAuthLoading}
                    style={styles.button}
                >
                    {isAuthLoading ? 'Connexion...' : 'Se connecter'}
                </Button>

                <TouchableOpacity 
                    style={styles.registerLink} 
                    // Remplacez par le chemin de votre écran d'inscription si vous en avez un
                    onPress={() => console.log("Naviguer vers l'inscription...")}
                >
                    <Text style={styles.registerText}>Pas encore de compte ? S'inscrire</Text>
                </TouchableOpacity>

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
        justifyContent: 'center',
        padding: 30,
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#FFCC00',
        textAlign: 'center',
        marginBottom: 40,
    },
    input: {
        marginBottom: 15,
        backgroundColor: '#333333',
    },
    button: {
        marginTop: 20,
        padding: 5,
        backgroundColor: '#FFCC00',
    },
    errorText: {
        color: '#FF4444',
        textAlign: 'center',
        marginBottom: 15,
    },
    registerLink: {
        marginTop: 30,
    },
    registerText: {
        color: '#CCCCCC',
        textAlign: 'center',
    }
});