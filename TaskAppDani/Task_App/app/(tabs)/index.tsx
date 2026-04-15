import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import AppColors from '../../constants/app-colors';
import api from '../../constants/api';

const formatTaskTime = (timeStr?: string) => {
  if (!timeStr) return 'All Day';
  if (timeStr.includes('T')) {
    const timePart = timeStr.split('T')[1];
    if (timePart) return timePart.substring(0, 5);
  }
  if (timeStr.length >= 5) return timeStr.substring(0, 5);
  return timeStr;
};

export default function HomeScreen() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const today = new Date().toISOString().split('T')[0];
      // Fetching tasks for today as an example
      const response = await api.get(`/tasks?date=${today}`);
      setTasks(response.data || []);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, [])
  );

  const handleDeleteTask = async (taskId: string) => {
    try {
      setIsLoading(true);
      await api.delete(`/tasks/${taskId}`);
      fetchTasks(); 
    } catch (error) {
      console.error('Failed to delete task', error);
      Alert.alert('Error', 'Failed to delete task.');
      setIsLoading(false);
    }
  };

  const confirmDelete = (taskId: string, taskTitle: string) => {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${taskTitle}"?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => handleDeleteTask(taskId) }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good Evening</Text>
            <Text style={styles.username}>Task Day</Text>
          </View>

          <TouchableOpacity style={styles.avatar} onPress={() => router.push('/profile' as any)}>
            <Ionicons name="person" size={20} color={AppColors.white} />
          </TouchableOpacity>
        </View>

        {tasks.length > 0 ? (
          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>TASK SPOTLIGHT</Text>
            <Text style={styles.heroTitle}>{tasks[0].Title}</Text>
            <Text style={styles.heroSubtitle}>
              {tasks[0].CategoryName || 'High Priority'}
            </Text>

            <View style={styles.heroFooter}>
              <View style={styles.priorityBadge}>
                <Ionicons name="flash" size={14} color={AppColors.white} />
                <Text style={styles.priorityText}>Up Next</Text>
              </View>

              <TouchableOpacity
                style={styles.openButton}
                onPress={() => router.push('/new-task' as any)}>
                <Text style={styles.openButtonText}>Add New</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>NO TASKS</Text>
            <Text style={styles.heroTitle}>You're all caught up!</Text>
            <Text style={styles.heroSubtitle}>
              Take a break or add a new task if you need to plan ahead.
            </Text>

            <View style={styles.heroFooter}>
              <TouchableOpacity
                style={styles.openButton}
                onPress={() => router.push('/new-task' as any)}>
                <Text style={styles.openButtonText}>Add New</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/new-task' as any)}>
            <Ionicons name="add-circle" size={22} color={AppColors.primary} />
            <Text style={styles.quickActionText}>New Task</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(tabs)/notes')}>
            <Ionicons name="mic" size={22} color={AppColors.primary} />
            <Text style={styles.quickActionText}>Quick Note</Text>
          </TouchableOpacity>

        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Timeline</Text>
          <Text style={styles.sectionLink}>See all</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color={AppColors.primary} style={{ marginTop: 20 }} />
        ) : tasks.length === 0 ? (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={{ color: AppColors.textMuted }}>No tasks for today. Add one above!</Text>
          </View>
        ) : (
          tasks.map((task, index) => (
            <View key={task.Id || index} style={styles.timelineCard}>
              <View style={styles.timelineHour}>
                <Text style={styles.timelineHourText}>{formatTaskTime(task.StartTime)}</Text>
              </View>

              <View style={styles.timelineDivider} />

              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>{task.Title}</Text>
                <Text style={styles.timelineSubtitle}>{task.CategoryName || 'No Category'}</Text>
              </View>

              <TouchableOpacity onPress={() => confirmDelete(task.Id, task.Title)} style={styles.deleteButton}>
                <Ionicons name="trash-outline" size={20} color="#ff4444" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.bottomInputBar}>
        <Ionicons name="search" size={18} color={AppColors.textMuted} />
        <Text style={styles.bottomInputText}>Type a task, thought or reminder...</Text>
        <TouchableOpacity onPress={() => router.push('/new-task' as any)}>
          <Ionicons name="add-circle" size={28} color={AppColors.primary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  container: {
    padding: 20,
    paddingBottom: 110,
  },
  header: {
    marginTop: 10,
    marginBottom: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: AppColors.textMuted,
    fontSize: 14,
  },
  username: {
    color: AppColors.text,
    fontSize: 28,
    fontWeight: '700',
    marginTop: 4,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: AppColors.cardSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  heroCard: {
    backgroundColor: AppColors.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
    marginBottom: 18,
  },
  heroLabel: {
    color: AppColors.primarySoft,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 10,
  },
  heroTitle: {
    color: AppColors.text,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  heroSubtitle: {
    color: AppColors.textMuted,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppColors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  priorityText: {
    color: AppColors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  openButton: {
    backgroundColor: AppColors.cardSoft,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  openButtonText: {
    color: AppColors.text,
    fontWeight: '700',
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  quickAction: {
    flex: 1,
    backgroundColor: AppColors.cardSoft,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  quickActionText: {
    color: AppColors.text,
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: AppColors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  sectionLink: {
    color: AppColors.primarySoft,
    fontWeight: '600',
  },
  timelineCard: {
    flexDirection: 'row',
    backgroundColor: AppColors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    marginBottom: 12,
    alignItems: 'center',
  },
  timelineHour: {
    width: 84,
  },
  timelineHourText: {
    color: AppColors.primarySoft,
    fontWeight: '700',
    fontSize: 13,
  },
  timelineDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: AppColors.border,
    marginHorizontal: 14,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    color: AppColors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  timelineSubtitle: {
    color: AppColors.textMuted,
    fontSize: 13,
  },
  bottomInputBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    backgroundColor: '#0B1220',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bottomInputText: {
    flex: 1,
    color: AppColors.textMuted,
    fontSize: 14,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});