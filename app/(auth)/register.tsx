// Fichier : app/(auth)/register.tsx

import React from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert } from 'react-native';
import { router } from 'expo-router';
import { auth } from '../../firebaseConfig'; // Assurez-vous que le chemin est correct
import { createUserWithEmailAndPassword } from 'firebase/auth';

export default function RegisterScreen() {
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [confirmPassword, setConfirmPassword] = React.useState('');

    const handleRegister = async () => {
        if (!email || !password || !confirmPassword) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs.");
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
            return;
        }

        try {
            // Crée le nouvel utilisateur dans Firebase Auth
            await createUserWithEmailAndPassword(auth, email, password);
            
            Alert.alert("Succès", "Compte créé ! Vous êtes maintenant connecté.");
            
            // L'AuthGate détecte la connexion et redirige automatiquement vers le Pokédex
            
        } catch (error) {
            console.error("Erreur d'inscription:", error.code);
            Alert.alert("Erreur d'inscription", "Cette adresse email est déjà utilisée ou le mot de passe est trop faible.");
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Créer un Compte</Text>
            
            <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
            />
            <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                placeholderTextColor="#999"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />
            <TextInput
                style={styles.input}
                placeholder="Confirmer le mot de passe"
                placeholderTextColor="#999"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
            />
            
            <Button 
                title="S'inscrire" 
                onPress={handleRegister} 
                color="#FFCC00"
            />
            
            <View style={styles.loginPrompt}>
                <Text style={styles.loginText}>Déjà un compte ?</Text>
                <Button 
                    title="Se connecter" 
                    onPress={() => router.replace('/(auth)/login')}
                    color="#AAA"
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#1E1E1E',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFCC00',
        marginBottom: 30,
        textAlign: 'center',
    },
    input: {
        height: 50,
        backgroundColor: '#333',
        marginBottom: 15,
        paddingHorizontal: 15,
        borderRadius: 8,
        color: 'white',
        fontSize: 16,
    },
    loginPrompt: {
        marginTop: 30,
        alignItems: 'center',
    },
    loginText: {
        color: '#AAA',
        marginBottom: 10,
    }
});