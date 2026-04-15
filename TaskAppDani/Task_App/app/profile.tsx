import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { removeToken } from '../constants/api';
import AppColors from '../constants/app-colors';

export default function ProfileScreen() {
    const handleLogout = async () => {
        try {
            await removeToken();
            router.replace('/login');
        } catch (error) {
            console.error('Error closing session', error);
            Alert.alert('Error', 'Could not log out correctly.');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="close" size={24} color={AppColors.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Account Profile</Text>
                <View style={{ width: 42 }} />
            </View>

            <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                    <Ionicons name="person" size={50} color={AppColors.white} />
                </View>
                <Text style={styles.userName}>TaskDay User</Text>
                <Text style={styles.userEmail}>user@example.com</Text>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color={AppColors.white} />
                    <Text style={styles.logoutBtnText}>Logout / Cerrar Sesión</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.background,
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    title: {
        color: AppColors.text,
        fontSize: 20,
        fontWeight: 'bold',
    },
    backBtn: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: AppColors.cardSoft,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    avatarContainer: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 40,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: AppColors.cardSoft,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: AppColors.primary,
        marginBottom: 16,
    },
    userName: {
        color: AppColors.text,
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    userEmail: {
        color: AppColors.textMuted,
        fontSize: 16,
    },
    actions: {
        marginTop: 'auto',
        marginBottom: 20,
    },
    logoutBtn: {
        flexDirection: 'row',
        backgroundColor: AppColors.warning,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    logoutBtnText: {
        color: AppColors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});
