import React, { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppColors from '../../constants/app-colors';
import api from '../../constants/api';

const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const formatTaskTime = (timeStr?: string) => {
  if (!timeStr) return 'All Day';
  if (timeStr.includes('T')) {
    const timePart = timeStr.split('T')[1];
    if (timePart) return timePart.substring(0, 5);
  }
  if (timeStr.length >= 5) return timeStr.substring(0, 5);
  return timeStr;
};

export default function CalendarScreen() {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [tasks, setTasks] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const currentYear = selectedDate.getFullYear();
    const currentMonth = selectedDate.getMonth();
    
    const daysInMonth = useMemo(() => {
        return new Date(currentYear, currentMonth + 1, 0).getDate();
    }, [currentYear, currentMonth]);

    const fetchTasksForDate = async (date: Date) => {
        setIsLoading(true);
        try {
            const isoStr = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0];
            const response = await api.get(`/tasks?date=${isoStr}`);
            setTasks(response.data || []);
        } catch (error) {
            console.error('Error fetching tasks', error);
            setTasks([]);
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchTasksForDate(selectedDate);
        }, [selectedDate])
    );

    const handleSelectDay = (dayNum: number) => {
        const newDate = new Date(currentYear, currentMonth, dayNum);
        setSelectedDate(newDate);
    };

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    return (
        <SafeAreaView style={styles.safe}>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Calendar</Text>
                <Text style={styles.subtitle}>Plan and review your monthly tasks</Text>

                <View style={styles.card}>
                    <View style={styles.monthHeader}>
                        <Text style={styles.monthText}>{monthNames[currentMonth]} {currentYear}</Text>
                        <Text style={styles.monthSub}>Monthly overview</Text>
                    </View>

                    <View style={styles.weekRow}>
                        {daysOfWeek.map((day, index) => (
                            <Text key={index} style={styles.dayName}>
                                {day}
                            </Text>
                        ))}
                    </View>

                    <View style={styles.grid}>
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const dateNum = i + 1;
                            const isSelected = selectedDate.getDate() === dateNum;

                            return (
                                <TouchableOpacity
                                    key={dateNum}
                                    style={[styles.dateCell, isSelected && styles.dateCellSelected]}
                                    onPress={() => handleSelectDay(dateNum)}>
                                    <Text style={[styles.dateText, isSelected && styles.dateTextSelected]}>
                                        {dateNum}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.eventsHeader}>
                    <Text style={styles.eventsTitle}>Daily Events</Text>
                    <Text style={styles.eventsDate}>{selectedDate.toLocaleDateString()}</Text>
                </View>

                {isLoading ? (
                    <ActivityIndicator size="large" color={AppColors.primary} style={{ marginTop: 20 }} />
                ) : tasks.length > 0 ? (
                    tasks.map((task, index) => (
                        <View key={task.Id || index} style={styles.eventCard}>
                            <View style={styles.eventTimeBadge}>
                                <Text style={styles.eventTimeText}>{formatTaskTime(task.StartTime)}</Text>
                            </View>
                            <View style={styles.eventInfo}>
                                <Text style={styles.eventTitle}>{task.Title}</Text>
                                <Text style={styles.eventSub}>{task.CategoryName || 'Scheduled activity'}</Text>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyTitle}>No events for this day</Text>
                        <Text style={styles.emptyText}>You can create new tasks via the Home tab.</Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: AppColors.background },
    container: { padding: 20, paddingBottom: 30 },
    title: {
        color: AppColors.text,
        fontSize: 30,
        fontWeight: '800',
        marginTop: 10,
    },
    subtitle: {
        color: AppColors.textMuted,
        fontSize: 14,
        marginTop: 6,
        marginBottom: 18,
    },
    card: {
        backgroundColor: AppColors.card,
        borderRadius: 24,
        padding: 18,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    monthHeader: {
        marginBottom: 18,
    },
    monthText: {
        color: AppColors.text,
        fontSize: 20,
        fontWeight: '700',
    },
    monthSub: {
        color: AppColors.textMuted,
        marginTop: 4,
    },
    weekRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    dayName: {
        width: '14.2%',
        textAlign: 'center',
        color: AppColors.textMuted,
        fontWeight: '700',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    dateCell: {
        width: '12.4%',
        aspectRatio: 1,
        borderRadius: 14,
        backgroundColor: AppColors.cardSoft,
        borderWidth: 1,
        borderColor: AppColors.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dateCellSelected: {
        backgroundColor: AppColors.primary,
    },
    dateText: {
        color: AppColors.text,
        fontWeight: '700',
    },
    dateTextSelected: {
        color: AppColors.white,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: AppColors.warning,
        marginTop: 4,
    },
    eventsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 24,
        marginBottom: 12,
        alignItems: 'center',
    },
    eventsTitle: {
        color: AppColors.text,
        fontSize: 20,
        fontWeight: '700',
    },
    eventsDate: {
        color: AppColors.primarySoft,
        fontWeight: '700',
    },
    eventCard: {
        backgroundColor: AppColors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: AppColors.border,
        padding: 16,
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
        alignItems: 'center',
    },
    eventTimeBadge: {
        backgroundColor: AppColors.cardSoft,
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    eventTimeText: {
        color: AppColors.primarySoft,
        fontWeight: '700',
        fontSize: 12,
    },
    eventInfo: {
        flex: 1,
    },
    eventTitle: {
        color: AppColors.text,
        fontWeight: '700',
        fontSize: 16,
        marginBottom: 4,
    },
    eventSub: {
        color: AppColors.textMuted,
        fontSize: 13,
    },
    emptyCard: {
        backgroundColor: AppColors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: AppColors.border,
        padding: 18,
    },
    emptyTitle: {
        color: AppColors.text,
        fontWeight: '700',
        fontSize: 16,
        marginBottom: 6,
    },
    emptyText: {
        color: AppColors.textMuted,
        lineHeight: 20,
    },
});