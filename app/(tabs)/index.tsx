import { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors } from '../../src/constants/colors';
import { useBabyStore } from '../../src/store/baby-store';
import { usePantryStore } from '../../src/store/pantry-store';
import { useMealStore } from '../../src/store/meal-store';
import { useDailySuggestionsHook } from '../../src/hooks/useDailySuggestions';
import { getAgeDisplay, getPrepForAge, getAgeInMonths, getAgeRange, MealSuggestion, Food } from '../../src/types';
import { checkIronIntake, enrichPrepText, getMealComboTitle } from '../../src/engine/meal-engine';
import { useFoodStore } from '../../src/store/food-store';
import { preloadFoodImages } from '../../src/services/image-service';
import { format } from 'date-fns';
import { FoodImage } from '../../src/components/food/FoodImage';

const babyPeek = require('../../assets/baby-peek.png');

const MEAL_ACCENT: Record<string, string> = {
  BREAKFAST: '#FFB74D',
  LUNCH: '#FF6B35',
  DINNER: '#FF6B6B',
  SNACK: '#B39DDB',
};

export default function HomeScreen() {
  const router = useRouter();
  const baby = useBabyStore((s) => s.baby);
  const foods = useFoodStore((s) => s.foods);
  const isStale = usePantryStore((s) => s.isStale);
  const mealLogs = useMealStore((s) => s.mealLogs);
  const logMeal = useMealStore((s) => s.logMeal);
  const { dailySuggestions, regenerate } = useDailySuggestionsHook();
  const loadPantry = usePantryStore((s) => s.loadPantry);
  const loadMealLogs = useMealStore((s) => s.loadMealLogs);

  useEffect(() => {
    if (baby) {
      loadPantry(baby.id);
      loadMealLogs(baby.id);
    }
  }, [baby?.id]);

  useEffect(() => {
    if (!baby || !dailySuggestions) return;
    const allFoods = [
      ...dailySuggestions.breakfast.foods,
      ...dailySuggestions.lunch.foods,
      ...dailySuggestions.dinner.foods,
    ];
    const ageRange = getAgeRange(getAgeInMonths(baby.birthDate));
    preloadFoodImages(allFoods, baby.feedingApproach, ageRange).catch(() => {});
  }, [dailySuggestions, baby?.feedingApproach, baby?.birthDate]);

  const ironStatus = checkIronIntake(mealLogs, foods);
  const ageInMonths = baby ? getAgeInMonths(baby.birthDate) : 7;
  const ironPercent = Math.round(
    (ironStatus.servingsEaten / Math.max(1, ironStatus.recommendedServings)) * 100
  );

  return (
    <LinearGradient
      colors={[Colors.bgTop, Colors.bgMid, Colors.bgBottom]}
      locations={[0, 0.5, 1]}
      style={styles.gradient}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {baby ? `${baby.name}'s` : "Today's"} Meals
            </Text>
            {baby && <Text style={styles.age}>{getAgeDisplay(baby.birthDate)}</Text>}
          </View>
          <Pressable onPress={() => router.push('/settings')} style={styles.settingsBtn}>
            <Text style={styles.settingsIcon}>&#9881;</Text>
          </Pressable>
        </View>

        {/* Pantry stale nudge */}
        {isStale() && (
          <Pressable style={styles.nudge} onPress={() => router.push('/pantry-refresh')}>
            <Text style={styles.nudgeIcon}>⚡</Text>
            <Text style={styles.nudgeText}>Pantry outdated — tap to refresh</Text>
          </Pressable>
        )}

        {/* Iron tracker — large frosted card */}
        <View style={styles.glassCard}>
          <View style={styles.ironHeader}>
            <View style={styles.iconCircle}>
              <Text style={styles.iconText}>Fe</Text>
            </View>
            <Text style={styles.ironTitle}>Iron Intake</Text>
            <View style={styles.iconCircleSmall}>
              <Text style={styles.arrowIcon}>↗</Text>
            </View>
          </View>

          <Text style={styles.ironPercent}>{ironPercent}%</Text>

          {/* Orange bar chart visual */}
          <View style={styles.barChart}>
            {Array.from({ length: 16 }).map((_, i) => {
              const filled = i < Math.round((ironPercent / 100) * 16);
              return (
                <View
                  key={i}
                  style={[
                    styles.barSegment,
                    filled ? styles.barFilled : styles.barEmpty,
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.ironRange}>
            <Text style={styles.ironRangeText}>0mg</Text>
            <Text style={styles.ironRangeText}>{ironStatus.message}</Text>
          </View>
        </View>

        {/* 2x2 Metric Grid */}
        {dailySuggestions && (
          <View style={styles.metricGrid}>
            <View style={styles.glassCardSmall}>
              <View style={styles.metricHeader}>
                <View style={styles.iconCircleSmall}>
                  <Text style={styles.iconTextSmall}>🍳</Text>
                </View>
                <View style={styles.iconCircleTiny}>
                  <Text style={styles.arrowIconTiny}>↗</Text>
                </View>
              </View>
              <Text style={styles.metricLabel}>Breakfast</Text>
              <Text style={styles.metricValue}>
                {dailySuggestions.breakfast.foods.length} foods
              </Text>
            </View>

            <View style={styles.glassCardSmall}>
              <View style={styles.metricHeader}>
                <View style={styles.iconCircleSmall}>
                  <Text style={styles.iconTextSmall}>🥗</Text>
                </View>
                <View style={styles.iconCircleTiny}>
                  <Text style={styles.arrowIconTiny}>↗</Text>
                </View>
              </View>
              <Text style={styles.metricLabel}>Lunch</Text>
              <Text style={styles.metricValue}>
                {dailySuggestions.lunch.foods.length} foods
              </Text>
            </View>

            <View style={styles.glassCardSmall}>
              <View style={styles.metricHeader}>
                <View style={styles.iconCircleSmall}>
                  <Text style={styles.iconTextSmall}>🍽</Text>
                </View>
                <View style={styles.iconCircleTiny}>
                  <Text style={styles.arrowIconTiny}>↗</Text>
                </View>
              </View>
              <Text style={styles.metricLabel}>Dinner</Text>
              <Text style={styles.metricValue}>
                {dailySuggestions.dinner.foods.length} foods
              </Text>
            </View>

            <View style={styles.glassCardSmall}>
              <View style={styles.metricHeader}>
                <View style={styles.iconCircleSmall}>
                  <Text style={styles.iconTextSmall}>🛡</Text>
                </View>
                <View style={styles.iconCircleTiny}>
                  <Text style={styles.arrowIconTiny}>↗</Text>
                </View>
              </View>
              <Text style={styles.metricLabel}>Allergens</Text>
              <Text style={styles.metricValue}>Tracked</Text>
            </View>
          </View>
        )}

        {/* Meal Detail Cards */}
        {dailySuggestions ? (
          <>
            <MealCard
              suggestion={dailySuggestions.breakfast}
              ageInMonths={ageInMonths}
              onLogMeal={(foodIds) => baby && logMeal(baby.id, 'BREAKFAST', foodIds)}
              onFoodPress={(id) => router.push(`/food/${id}`)}
            />
            <MealCard
              suggestion={dailySuggestions.lunch}
              ageInMonths={ageInMonths}
              onLogMeal={(foodIds) => baby && logMeal(baby.id, 'LUNCH', foodIds)}
              onFoodPress={(id) => router.push(`/food/${id}`)}
            />
            <MealCard
              suggestion={dailySuggestions.dinner}
              ageInMonths={ageInMonths}
              onLogMeal={(foodIds) => baby && logMeal(baby.id, 'DINNER', foodIds)}
              onFoodPress={(id) => router.push(`/food/${id}`)}
            />

            <Pressable style={styles.refreshButton} onPress={regenerate}>
              <Text style={styles.refreshText}>Regenerate meals</Text>
            </Pressable>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Image source={babyPeek} style={styles.emptyMascot} resizeMode="contain" />
            <Text style={styles.emptyTitle}>No meals yet</Text>
            <Text style={styles.emptyText}>
              Add foods to your pantry to unlock daily meal plans.
            </Text>
            <Pressable style={styles.emptyButton} onPress={() => router.push('/(tabs)/pantry')}>
              <Text style={styles.emptyButtonText}>Set up pantry</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

function MealCard({
  suggestion,
  ageInMonths,
  onLogMeal,
  onFoodPress,
}: {
  suggestion: MealSuggestion;
  ageInMonths: number;
  onLogMeal: (foodIds: string[]) => void;
  onFoodPress: (id: string) => void;
}) {
  const mealLabel: Record<string, string> = {
    BREAKFAST: 'Breakfast',
    LUNCH: 'Lunch',
    DINNER: 'Dinner',
    SNACK: 'Snack',
  };

  const accent = MEAL_ACCENT[suggestion.mealType] || Colors.amber;
  const comboTitle = suggestion.foods.length > 1
    ? getMealComboTitle(suggestion.foods)
    : null;

  return (
    <View style={styles.glassCard}>
      <View style={styles.mealHeader}>
        <Text style={styles.mealType}>{mealLabel[suggestion.mealType]}</Text>
        {suggestion.hasIronRich && (
          <View style={[styles.ironTag, { backgroundColor: accent + '30' }]}>
            <Text style={[styles.ironTagText, { color: accent }]}>Fe</Text>
          </View>
        )}
      </View>

      {comboTitle && (
        <Text style={[styles.comboTitle, { color: accent }]}>{comboTitle}</Text>
      )}

      {suggestion.foods.map((food, idx) => (
        <Pressable key={food.id} style={[
          styles.foodRow,
          idx < suggestion.foods.length - 1 && styles.foodRowBorder,
        ]} onPress={() => onFoodPress(food.id)}>
          <FoodImage food={food} size={44} borderRadius={12} />
          <View style={styles.foodRowText}>
            <Text style={styles.foodRowName}>{food.name}</Text>
            <Text style={styles.foodRowPrep} numberOfLines={2}>
              {enrichPrepText(getPrepForAge(food, ageInMonths), food, suggestion.foods)}
            </Text>
          </View>
        </Pressable>
      ))}

      <Pressable
        style={[styles.logButton, { backgroundColor: accent }]}
        onPress={() => onLogMeal(suggestion.foods.map((f) => f.id))}
      >
        <Text style={styles.logButtonText}>Log as eaten</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 48,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  age: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: 4,
  },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.iconBg,
    borderWidth: 1,
    borderColor: Colors.iconBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 18,
    color: Colors.textSecondary,
  },
  nudge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
    padding: 14,
    borderRadius: 18,
    marginBottom: 14,
  },
  nudgeIcon: {
    fontSize: 18,
  },
  nudgeText: {
    fontSize: 14,
    color: Colors.coral,
    fontWeight: '600',
  },

  // --- Frosted Glass Cards ---
  glassCard: {
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  glassCardSmall: {
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    borderRadius: 18,
    padding: 16,
    flex: 1,
  },

  // --- Icon circles (like Oura) ---
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.iconBg,
    borderWidth: 1,
    borderColor: Colors.iconBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.amber,
  },
  iconCircleSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.iconBg,
    borderWidth: 1,
    borderColor: Colors.iconBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconTextSmall: {
    fontSize: 14,
  },
  iconCircleTiny: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.iconBg,
    borderWidth: 1,
    borderColor: Colors.iconBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowIcon: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  arrowIconTiny: {
    fontSize: 12,
    color: Colors.textMuted,
  },

  // --- Iron card ---
  ironHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  ironTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  ironPercent: {
    fontSize: 48,
    fontWeight: '300',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  barChart: {
    flexDirection: 'row',
    gap: 3,
    marginBottom: 10,
    height: 32,
    alignItems: 'flex-end',
  },
  barSegment: {
    flex: 1,
    borderRadius: 4,
    minHeight: 8,
  },
  barFilled: {
    height: '100%',
    backgroundColor: Colors.amber,
  },
  barEmpty: {
    height: '60%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  ironRange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ironRangeText: {
    fontSize: 12,
    color: Colors.textMuted,
  },

  // --- Metric Grid (2x2) ---
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 14,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  metricLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  // --- Meal cards ---
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  comboTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  mealType: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  ironTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  ironTagText: {
    fontSize: 11,
    fontWeight: '700',
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  foodRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  foodRowText: {
    flex: 1,
  },
  foodRowName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  foodRowPrep: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
    lineHeight: 18,
  },
  logButton: {
    marginTop: 14,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  logButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1520',
  },
  refreshButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  refreshText: {
    fontSize: 14,
    color: Colors.amber,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyMascot: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.8,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  emptyButton: {
    backgroundColor: Colors.amber,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
  },
  emptyButtonText: {
    color: '#1A1520',
    fontWeight: '600',
    fontSize: 15,
  },
});
