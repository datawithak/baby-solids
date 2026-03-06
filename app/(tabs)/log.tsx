import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { Colors } from '../../src/constants/colors';
import { useBabyStore } from '../../src/store/baby-store';
import { useMealStore } from '../../src/store/meal-store';
import { useFoodStore } from '../../src/store/food-store';
import { MealLog } from '../../src/types';
import { format, subDays, addDays } from 'date-fns';

const mealTypeLabel = {
  BREAKFAST: 'Breakfast',
  LUNCH: 'Lunch',
  DINNER: 'Dinner',
  SNACK: 'Snack',
};

const MEAL_LOG_STYLES: Record<string, { bg: string; accent: string }> = {
  BREAKFAST: { bg: Colors.ironGoldLight, accent: Colors.amber },
  LUNCH: { bg: Colors.charcoal, accent: Colors.amber },
  DINNER: { bg: '#FFF0F5', accent: Colors.magenta },
  SNACK: { bg: Colors.sand, accent: Colors.sunset },
};

export default function LogScreen() {
  const baby = useBabyStore((s) => s.baby);
  const mealLogs = useMealStore((s) => s.mealLogs);
  const loadMealLogs = useMealStore((s) => s.loadMealLogs);
  const getFoodById = useFoodStore((s) => s.getFoodById);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    if (baby) loadMealLogs(baby.id);
  }, [baby?.id]);

  const today = new Date();
  const weekDates = Array.from({ length: 7 }, (_, i) =>
    format(subDays(today, 6 - i), 'yyyy-MM-dd')
  );

  const dayMeals = mealLogs.filter((m) => m.date === selectedDate);

  const renderMealLog = ({ item }: { item: MealLog }) => {
    const foodNames = item.foodsEaten
      .map((id) => getFoodById(id)?.name ?? id)
      .join(', ');

    const style = MEAL_LOG_STYLES[item.mealType] || MEAL_LOG_STYLES.SNACK;
    const isDark = item.mealType === 'LUNCH';

    return (
      <View style={[styles.logCard, { backgroundColor: style.bg }]}>
        <View style={styles.logHeader}>
          <Text style={[styles.logMealType, isDark && { color: Colors.white }]}>
            {mealTypeLabel[item.mealType]}
          </Text>
          {item.hadReaction && (
            <View style={styles.reactionBadge}>
              <Text style={styles.reactionBadgeText}>REACTION</Text>
            </View>
          )}
        </View>
        <Text style={[styles.logFoods, isDark && { color: Colors.muted }]}>{foodNames}</Text>
        {item.notes ? <Text style={[styles.logNotes, isDark && { color: '#666' }]}>{item.notes}</Text> : null}
        {item.hadReaction && item.reactionNotes ? (
          <Text style={styles.logReaction}>{item.reactionNotes}</Text>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Week Calendar */}
      <View style={styles.weekRow}>
        {weekDates.map((date) => {
          const d = new Date(date + 'T12:00:00');
          const isSelected = date === selectedDate;
          const hasMeals = mealLogs.some((m) => m.date === date);
          return (
            <Pressable
              key={date}
              style={[styles.dayButton, isSelected && styles.daySelected]}
              onPress={() => setSelectedDate(date)}
            >
              <Text style={[styles.dayLabel, isSelected && styles.dayLabelSelected]}>
                {format(d, 'EEE')}
              </Text>
              <Text style={[styles.dayNumber, isSelected && styles.dayNumberSelected]}>
                {format(d, 'd')}
              </Text>
              {hasMeals && <View style={[styles.dot, isSelected && styles.dotSelected]} />}
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.dateTitle}>
        {format(new Date(selectedDate + 'T12:00:00'), 'EEEE, MMMM d')}
      </Text>

      <FlatList
        data={dayMeals}
        renderItem={renderMealLog}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No meals logged</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  weekRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'space-around',
  },
  dayButton: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 28,
    minWidth: 44,
  },
  daySelected: {
    backgroundColor: Colors.amber,
    shadowColor: Colors.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  dayLabel: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  dayLabelSelected: {
    color: Colors.charcoal,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.charcoal,
    marginTop: 2,
  },
  dayNumberSelected: {
    color: Colors.charcoal,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.amber,
    marginTop: 3,
  },
  dotSelected: {
    backgroundColor: Colors.charcoal,
  },
  dateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.charcoal,
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 12,
  },
  logCard: {
    borderRadius: 20,
    padding: 18,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logMealType: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.charcoal,
  },
  reactionBadge: {
    backgroundColor: Colors.magenta,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  reactionBadgeText: {
    fontSize: 10,
    color: Colors.white,
    fontWeight: '900',
    letterSpacing: 1,
  },
  logFoods: {
    fontSize: 14,
    color: Colors.brown,
    lineHeight: 20,
  },
  logNotes: {
    fontSize: 13,
    color: Colors.brownLight,
    marginTop: 4,
    fontStyle: 'italic',
  },
  logReaction: {
    fontSize: 13,
    color: Colors.magenta,
    marginTop: 4,
    fontWeight: '600',
  },
  empty: {
    textAlign: 'center',
    color: Colors.muted,
    marginTop: 48,
    fontSize: 15,
    fontWeight: '600',
  },
});
