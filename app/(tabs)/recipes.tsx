import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SectionList, Pressable, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { useRecipeStore } from '../../src/store/recipe-store';
import { useBabyStore } from '../../src/store/baby-store';
import { Recipe, MealType, getAgeInMonths } from '../../src/types';

const MEAL_TYPES: { value: MealType | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'BREAKFAST', label: 'Breakfast' },
  { value: 'LUNCH', label: 'Lunch' },
  { value: 'DINNER', label: 'Dinner' },
];

const mealEmoji: Record<MealType, string> = {
  BREAKFAST: '🥣',
  LUNCH: '🍲',
  DINNER: '🍛',
  SNACK: '🍎',
};

export default function RecipesScreen() {
  const router = useRouter();
  const baby = useBabyStore((s) => s.baby);
  const loadRecipes = useRecipeStore((s) => s.loadRecipes);
  const isLoaded = useRecipeStore((s) => s.isLoaded);
  const searchQuery = useRecipeStore((s) => s.searchQuery);
  const selectedMealType = useRecipeStore((s) => s.selectedMealType);
  const setSearchQuery = useRecipeStore((s) => s.setSearchQuery);
  const setSelectedMealType = useRecipeStore((s) => s.setSelectedMealType);
  const setSelectedAgeMonths = useRecipeStore((s) => s.setSelectedAgeMonths);
  const getFilteredRecipes = useRecipeStore((s) => s.getFilteredRecipes);

  useEffect(() => {
    if (!isLoaded) loadRecipes();
  }, [isLoaded]);

  useEffect(() => {
    if (baby) {
      const age = getAgeInMonths(baby.birthDate);
      setSelectedAgeMonths(age);
    } else {
      setSelectedAgeMonths(null);
    }
  }, [baby]);

  const recipes = getFilteredRecipes();

  // Group by mealType for SectionList
  const sectionOrder: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];
  const grouped = new Map<MealType, Recipe[]>();
  for (const r of recipes) {
    const list = grouped.get(r.mealType) || [];
    list.push(r);
    grouped.set(r.mealType, list);
  }

  const sections = sectionOrder
    .filter((mt) => grouped.has(mt))
    .map((mt) => ({
      title: mt,
      data: grouped.get(mt)!,
    }));

  const renderRecipe = ({ item }: { item: Recipe }) => (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/recipe/${item.id}`)}
    >
      <View style={styles.cardTop}>
        <Text style={styles.cardEmoji}>{mealEmoji[item.mealType]}</Text>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <View style={styles.cardBadges}>
            <Text style={styles.agePill}>{item.ageMonths}mo</Text>
            <Text style={styles.calPill}>{item.nutrition.calories} cal</Text>
          </View>
        </View>
      </View>
      <Text style={styles.cardIngredients} numberOfLines={1}>
        {item.ingredients.slice(0, 3).join(' · ')}
      </Text>
    </Pressable>
  );

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{section.title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search recipes..."
        placeholderTextColor={Colors.muted}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={styles.chips}>
        {MEAL_TYPES.map((mt) => {
          const isActive = selectedMealType === mt.value;
          return (
            <Pressable
              key={mt.label}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => setSelectedMealType(mt.value)}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {mt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderRecipe}
        renderSectionHeader={renderSectionHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled
        ListEmptyComponent={
          <Text style={styles.empty}>No recipes for this age</Text>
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
  search: {
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: Colors.cream,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.charcoal,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: Colors.neuDark,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  chips: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.amber,
    borderColor: Colors.amber,
    shadowColor: Colors.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  chipText: {
    fontSize: 13,
    color: Colors.brownLight,
    fontWeight: '700',
  },
  chipTextActive: {
    color: Colors.charcoal,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  sectionHeader: {
    backgroundColor: Colors.cream,
    paddingVertical: 10,
    paddingTop: 16,
  },
  sectionHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.brownLight,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: Colors.cream,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: Colors.neuDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  cardEmoji: {
    fontSize: 32,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: 4,
  },
  cardBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  agePill: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.sage,
    backgroundColor: Colors.sageLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    overflow: 'hidden',
  },
  calPill: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.amberDark,
    backgroundColor: Colors.ironGoldLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardIngredients: {
    fontSize: 13,
    color: Colors.brownLight,
    marginLeft: 44,
  },
  empty: {
    textAlign: 'center',
    color: Colors.muted,
    marginTop: 48,
    fontSize: 15,
    fontWeight: '600',
  },
});
