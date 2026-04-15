import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import AppColors from '../constants/app-colors';
import api, { setToken } from '../constants/api';

export default function RegisterScreen() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        if (!fullName || !email || !password || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/auth/register', { fullName, email, password });

            if (response.data && response.data.token) {
                await setToken(response.data.token);
                Alert.alert('Success', 'Account created successfully!');
                router.replace('/(tabs)');
            } else {
                Alert.alert('Error', 'Invalid registration response.');
            }
        } catch (error: any) {
            console.error('Registration error', error);
            const msg = error.response?.data?.message || 'Failed to register.';
            Alert.alert('Error', msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                <View>
                    <Text style={styles.logo}>TaskDayFast</Text>
                    <Text style={styles.title}>Create account</Text>
                    <Text style={styles.subtitle}>
                        Start organizing your tasks, notes and reminders in one place
                    </Text>
                </View>

                <View style={styles.form}>
                    <TextInput
                        placeholder="Full name"
                        placeholderTextColor={AppColors.textMuted}
                        style={styles.input}
                        value={fullName}
                        onChangeText={setFullName}
                        autoCapitalize="words"
                    />

                    <TextInput
                        placeholder="Email"
                        placeholderTextColor={AppColors.textMuted}
                        style={styles.input}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <TextInput
                        placeholder="Password"
                        placeholderTextColor={AppColors.textMuted}
                        secureTextEntry
                        style={styles.input}
                        value={password}
                        onChangeText={setPassword}
                    />

                    <TextInput
                        placeholder="Confirm password"
                        placeholderTextColor={AppColors.textMuted}
                        secureTextEntry
                        style={styles.input}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                    />

                    <TouchableOpacity style={styles.registerButton} onPress={handleRegister} disabled={isLoading}>
                        {isLoading ? (
                            <ActivityIndicator color={AppColors.white} />
                        ) : (
                            <Text style={styles.registerButtonText}>Create account</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => router.push('/login' as any)}>

                        <Text style={styles.link}>
                            Already have an account? <Text style={styles.linkStrong}>Login</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: AppColors.background },
    container: {
        flex: 1,
        padding: 24,
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingBottom: 40,
    },
    logo: {
        color: AppColors.primarySoft,
        fontWeight: '800',
        fontSize: 16,
        marginBottom: 18,
        letterSpacing: 1,
    },
    title: {
        color: AppColors.text,
        fontSize: 34,
        fontWeight: '800',
        marginBottom: 10,
    },
    subtitle: {
        color: AppColors.textMuted,
        fontSize: 15,
        lineHeight: 23,
    },
    form: {
        gap: 14,
    },
    input: {
        backgroundColor: AppColors.card,
        color: AppColors.text,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: AppColors.border,
        paddingHorizontal: 16,
        paddingVertical: 16,
        fontSize: 15,
    },
    registerButton: {
        backgroundColor: AppColors.primary,
        paddingVertical: 16,
        borderRadius: 18,
        alignItems: 'center',
        marginTop: 6,
    },
    registerButtonText: {
        color: AppColors.white,
        fontSize: 16,
        fontWeight: '800',
    },
    link: {
        color: AppColors.textMuted,
        textAlign: 'center',
        marginTop: 10,
    },
    linkStrong: {
        color: AppColors.primarySoft,
        fontWeight: '800',
    },
});