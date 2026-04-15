import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TextInput,
    TouchableOpacity,
    Alert,
    Keyboard,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import AppColors from '../../constants/app-colors';

const FAST_NOTE_KEY = 'taskdayfast_fast_note';

export default function NotesScreen() {
    const [note, setNote] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const loadNote = async () => {
            try {
                const savedNote = await SecureStore.getItemAsync(FAST_NOTE_KEY);
                if (savedNote) setNote(savedNote);
            } catch (error) {
                console.error("Failed to load fast note", error);
            }
        };
        loadNote();
    }, []);

    const handleSaveNote = async () => {
        setIsSaving(true);
        try {
            await SecureStore.setItemAsync(FAST_NOTE_KEY, note);
            Keyboard.dismiss();
            Alert.alert('Success', 'Nota guardada localmente.');
        } catch (error) {
            console.error("Failed to save note", error);
            Alert.alert('Error', 'No se pudo guardar la nota.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                <Text style={styles.title}>Fast Note</Text>
                <Text style={styles.subtitle}>Capture ideas before they disappear</Text>

                <View style={styles.editorCard}>
                    <TextInput
                        multiline
                        placeholder="Escribe tus pensamientos aquí..."
                        placeholderTextColor={AppColors.textMuted}
                        style={styles.textArea}
                        value={note}
                        onChangeText={setNote}
                    />

                    <View style={styles.attachRow}>
                        <TouchableOpacity style={styles.iconBtn}>
                            <Ionicons name="image" size={20} color={AppColors.primary} />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.iconBtn}>
                            <Ionicons name="document-attach" size={20} color={AppColors.primary} />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.iconBtn}>
                            <Ionicons name="camera" size={20} color={AppColors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.actionsRow}>
                    <TouchableOpacity style={styles.pill}>
                        <Text style={styles.pillText}>Label</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.pill}>
                        <Text style={styles.pillText}>Reminder</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.pill}>
                        <Text style={styles.pillText}>Share</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSaveNote} disabled={isSaving}>
                    {isSaving ? (
                        <ActivityIndicator color={AppColors.white} />
                    ) : (
                        <Text style={styles.saveButtonText}>Save Note</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: AppColors.background },
    container: { flex: 1, padding: 20, paddingTop: 28 },
    title: {
        color: AppColors.text,
        fontSize: 30,
        fontWeight: '800',
    },
    subtitle: {
        color: AppColors.textMuted,
        marginTop: 6,
        marginBottom: 20,
    },
    editorCard: {
        flex: 1,
        backgroundColor: AppColors.card,
        borderRadius: 24,
        padding: 18,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    textArea: {
        flex: 1,
        color: AppColors.text,
        fontSize: 16,
        textAlignVertical: 'top',
        lineHeight: 24,
    },
    attachRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    iconBtn: {
        width: 46,
        height: 46,
        borderRadius: 14,
        backgroundColor: AppColors.cardSoft,
        borderWidth: 1,
        borderColor: AppColors.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 18,
        marginBottom: 18,
    },
    pill: {
        backgroundColor: AppColors.cardSoft,
        borderWidth: 1,
        borderColor: AppColors.border,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 999,
    },
    pillText: {
        color: AppColors.text,
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: AppColors.primary,
        borderRadius: 18,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveButtonText: {
        color: AppColors.white,
        fontWeight: '800',
        fontSize: 16,
    },
});