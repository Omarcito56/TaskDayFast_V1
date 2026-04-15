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

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter email and password.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/auth/login', { email, password });

            if (response.data && response.data.token) {
                await setToken(response.data.token);
                router.replace('/(tabs)');
            } else {
                Alert.alert('Error', 'Invalid login response.');
            }
        } catch (error: any) {
            console.error('Login error', error);
            const msg = error.response?.data?.message || 'Failed to login.';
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
                    <Text style={styles.title}>Welcome back</Text>
                    <Text style={styles.subtitle}>
                        Secure access to your tasks, notes and daily schedule
                    </Text>
                </View>

                <View style={styles.form}>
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

                    <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={isLoading}>
                        {isLoading ? (
                            <ActivityIndicator color={AppColors.white} />
                        ) : (
                            <Text style={styles.loginButtonText}>Login</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => router.push('/register' as any)}>

                        <Text style={styles.link}>
                            Don’t have an account? <Text style={styles.linkStrong}>Register</Text>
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
        paddingTop: 70,
        paddingBottom: 50,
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
    loginButton: {
        backgroundColor: AppColors.primary,
        paddingVertical: 16,
        borderRadius: 18,
        alignItems: 'center',
        marginTop: 6,
    },
    loginButtonText: {
        color: AppColors.white,
        fontSize: 16,
        fontWeight: '800',
    },
    socialButton: {
        backgroundColor: AppColors.cardSoft,
        paddingVertical: 16,
        borderRadius: 18,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    socialText: {
        color: AppColors.text,
        fontWeight: '700',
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