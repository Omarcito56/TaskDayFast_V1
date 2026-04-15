import React, { useState, createElement } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import AppColors from '../constants/app-colors';
import api from '../constants/api';

export default function NewTaskScreen() {
    const [title, setTitle] = useState('');
    const [categoryId, setCategoryId] = useState<number | null>(1); // 1 = Trabajo
    const [isLoading, setIsLoading] = useState(false);

    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    const onDateChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || date;
        setShowDatePicker(Platform.OS === 'ios');
        setDate(currentDate);
    };

    const onTimeChange = (event: any, selectedTime?: Date) => {
        const currentTime = selectedTime || date;
        setShowTimePicker(Platform.OS === 'ios');
        const newDate = new Date(date);
        newDate.setHours(currentTime.getHours());
        newDate.setMinutes(currentTime.getMinutes());
        setDate(newDate);
    };

    const handleSaveTask = async () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Task title is required.');
            return;
        }

        setIsLoading(true);
        try {
            const dateString = date.toISOString().split('T')[0];
            const timeString = date.toTimeString().split(' ')[0];

            await api.post('/tasks', {
                title: title,
                date: dateString,
                startTime: timeString,
                endTime: timeString,
                categoryId: categoryId,
                reminderMinutes: 15,
            });

            Alert.alert('Success', 'Task created!');
            router.back();
        } catch (error: any) {
            console.error('Error creating task', error);
            const msg = error.response?.data?.message || 'Failed to create task.';
            Alert.alert('Error', msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name="chevron-back" size={22} color={AppColors.text} />
                    </TouchableOpacity>

                    <Text style={styles.title}>New Task</Text>

                    <View style={{ width: 42 }} />
                </View>

                <View style={styles.card}>
                    <Text style={styles.label}>Task title</Text>
                    <TextInput
                        placeholder="Enter your task..."
                        placeholderTextColor={AppColors.textMuted}
                        style={styles.input}
                        value={title}
                        onChangeText={setTitle}
                    />

                    <Text style={styles.label}>Date</Text>
                    {Platform.OS === 'web' ? (
                        createElement('input', {
                            type: 'date',
                            value: date.toISOString().split('T')[0],
                            onChange: (e: any) => {
                                if(e.target.value) setDate(new Date(e.target.value));
                            },
                            style: {
                                backgroundColor: AppColors.cardSoft,
                                borderWidth: '1px',
                                borderColor: AppColors.border,
                                borderRadius: 18,
                                color: AppColors.text,
                                padding: 16,
                                fontSize: 15,
                                outline: 'none'
                            }
                        })
                    ) : (
                        <TouchableOpacity style={styles.selector} onPress={() => setShowDatePicker(true)}>
                            <Text style={styles.selectorText}>{date.toLocaleDateString()}</Text>
                            <Ionicons name="calendar-outline" size={18} color={AppColors.primary} />
                        </TouchableOpacity>
                    )}

                    <Text style={styles.label}>Time</Text>
                    {Platform.OS === 'web' ? (
                        createElement('input', {
                            type: 'time',
                            value: date.toTimeString().split(' ')[0].substring(0,5),
                            onChange: (e: any) => {
                                if(e.target.value) {
                                    const newDate = new Date(date);
                                    const [h, m] = e.target.value.split(':');
                                    newDate.setHours(parseInt(h, 10));
                                    newDate.setMinutes(parseInt(m, 10));
                                    setDate(newDate);
                                }
                            },
                            style: {
                                backgroundColor: AppColors.cardSoft,
                                borderWidth: '1px',
                                borderColor: AppColors.border,
                                borderRadius: 18,
                                color: AppColors.text,
                                padding: 16,
                                fontSize: 15,
                                outline: 'none'
                            }
                        })
                    ) : (
                        <TouchableOpacity style={styles.selector} onPress={() => setShowTimePicker(true)}>
                            <Text style={styles.selectorText}>{date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
                            <Ionicons name="time-outline" size={18} color={AppColors.primary} />
                        </TouchableOpacity>
                    )}

                    {showDatePicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="default"
                            onChange={onDateChange}
                        />
                    )}

                    {showTimePicker && (
                        <DateTimePicker
                            value={date}
                            mode="time"
                            display="default"
                            onChange={onTimeChange}
                        />
                    )}

                    <Text style={styles.label}>Category</Text>
                    <View style={styles.categoriesRow}>
                        <TouchableOpacity
                            style={[styles.categoryChip, categoryId === 1 && styles.categorySelected]}
                            onPress={() => setCategoryId(1)}
                        >
                            <Text style={categoryId === 1 ? styles.categorySelectedText : styles.categoryText}>Trabajo</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.categoryChip, categoryId === 4 && styles.categorySelected]}
                            onPress={() => setCategoryId(4)}
                        >
                            <Text style={categoryId === 4 ? styles.categorySelectedText : styles.categoryText}>Estudio</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.categoryChip, categoryId === 2 && styles.categorySelected]}
                            onPress={() => setCategoryId(2)}
                        >
                            <Text style={categoryId === 2 ? styles.categorySelectedText : styles.categoryText}>Personal</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.saveButton} onPress={handleSaveTask} disabled={isLoading}>
                        {isLoading ? (
                            <ActivityIndicator color={AppColors.white} />
                        ) : (
                            <Text style={styles.saveButtonText}>Save Task</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: AppColors.background },
    container: { flex: 1, padding: 20, paddingTop: 14 },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    backBtn: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: AppColors.cardSoft,
        borderWidth: 1,
        borderColor: AppColors.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        color: AppColors.text,
        fontSize: 24,
        fontWeight: '800',
    },
    card: {
        marginTop: 24,
        backgroundColor: AppColors.card,
        borderRadius: 24,
        padding: 18,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    label: {
        color: AppColors.text,
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 8,
        marginTop: 14,
    },
    input: {
        backgroundColor: AppColors.cardSoft,
        borderWidth: 1,
        borderColor: AppColors.border,
        borderRadius: 18,
        color: AppColors.text,
        paddingHorizontal: 16,
        paddingVertical: 16,
        fontSize: 15,
    },
    selector: {
        backgroundColor: AppColors.cardSoft,
        borderWidth: 1,
        borderColor: AppColors.border,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    selectorText: {
        color: AppColors.text,
        fontSize: 15,
    },
    categoriesRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 6,
        flexWrap: 'wrap',
    },
    categoryChip: {
        backgroundColor: AppColors.cardSoft,
        borderWidth: 1,
        borderColor: AppColors.border,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 999,
    },
    categorySelected: {
        backgroundColor: AppColors.primary,
        borderColor: AppColors.primary,
    },
    categoryText: {
        color: AppColors.text,
        fontWeight: '600',
    },
    categorySelectedText: {
        color: AppColors.white,
        fontWeight: '700',
    },
    saveButton: {
        backgroundColor: AppColors.primary,
        borderRadius: 18,
        paddingVertical: 17,
        alignItems: 'center',
        marginTop: 28,
    },
    saveButtonText: {
        color: AppColors.white,
        fontSize: 16,
        fontWeight: '800',
    },
});