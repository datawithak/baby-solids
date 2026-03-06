import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { useRecipeStore } from '../../src/store/recipe-store';
import { MealType } from '../../src/types';

const mealEmoji: Record<MealType, string> = {
  BREAKFAST: '🥣',
  LUNCH: '🍲',
  DINNER: '🍛',
  SNACK: '🍎',
};

const mealLabel: Record<MealType, string> = {
  BREAKFAST: 'Breakfast',
  LUNCH: 'Lunch',
  DINNER: 'Dinner',
  SNACK: 'Snack',
};

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipeStore((s) => s.getRecipeById)(id);

  if (!recipe) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Recipe not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero */}
      <View style={styles.heroArea}>
        <Text style={styles.heroEmoji}>{mealEmoji[recipe.mealType]}</Text>
      </View>

      {/* Name */}
      <Text style={styles.name}>{recipe.name}</Text>

      {/* Meta row */}
      <View style={styles.metaRow}>
        <Text style={styles.agePill}>{recipe.ageMonths} months</Text>
        <Text style={styles.mealPill}>{mealLabel[recipe.mealType]}</Text>
        <Text style={styles.calPill}>{recipe.nutrition.calories} cal</Text>
      </View>

      <View style={styles.divider} />

      {/* Ingredients */}
      <Section title="Ingredients">
        {recipe.ingredients.map((ing, i) => (
          <View key={i} style={styles.ingredientRow}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.ingredientText}>{ing}</Text>
          </View>
        ))}
      </Section>

      {/* Preparation */}
      <Section title="Preparation">
        <Text style={styles.sectionText}>{recipe.preparation}</Text>
      </Section>

      {/* Nutrition */}
      <Section title="Nutrition">
        <View style={styles.nutritionCard}>
          <View style={styles.nutritionGrid}>
            <NutritionItem label="Calories" value={`${recipe.nutrition.calories}`} />
            <NutritionItem label="Protein" value={`${recipe.nutrition.protein_g}g`} />
            <NutritionItem label="Carbs" value={`${recipe.nutrition.carbs_g}g`} />
            <NutritionItem label="Fat" value={`${recipe.nutrition.fat_g}g`} />
          </View>
          {recipe.nutrition.notes ? (
            <Text style={styles.nutritionNotes}>{recipe.nutrition.notes}</Text>
          ) : null}
        </View>
      </Section>

      {/* Source */}
      {recipe.source ? (
        <Section title="Source">
          <Text style={styles.sourceText}>{recipe.source}</Text>
        </Section>
      ) : null}

    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function NutritionItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.nutritionItem}>
      <Text style={styles.nutritionValue}>{value}</Text>
      <Text style={styles.nutritionLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    paddingBottom: 48,
  },
  heroArea: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: Colors.cream,
  },
  heroEmoji: {
    fontSize: 120,
  },
  name: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.charcoal,
    letterSpacing: -0.5,
    paddingHorizontal: 24,
    paddingTop: 20,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  agePill: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.sage,
    backgroundColor: Colors.sageLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    overflow: 'hidden',
  },
  mealPill: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.amberDark,
    backgroundColor: Colors.ironGoldLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    overflow: 'hidden',
    textTransform: 'uppercase',
  },
  calPill: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.brownLight,
    backgroundColor: Colors.cream,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 24,
    marginVertical: 20,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.brownLight,
    letterSpacing: 0.5,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  sectionText: {
    fontSize: 15,
    color: Colors.brown,
    lineHeight: 22,
  },
  ingredientRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  bullet: {
    fontSize: 15,
    color: Colors.amber,
    fontWeight: '700',
  },
  ingredientText: {
    fontSize: 15,
    color: Colors.brown,
    lineHeight: 22,
    flex: 1,
  },
  nutritionCard: {
    backgroundColor: Colors.cream,
    borderRadius: 16,
    padding: 18,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionItem: {
    alignItems: 'center',
    gap: 4,
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  nutritionLabel: {
    fontSize: 12,
    color: Colors.brownLight,
    fontWeight: '600',
  },
  nutritionNotes: {
    fontSize: 13,
    color: Colors.muted,
    marginTop: 14,
    lineHeight: 18,
  },
  sourceText: {
    fontSize: 13,
    color: Colors.muted,
    fontStyle: 'italic',
  },
  error: {
    fontSize: 16,
    color: Colors.danger,
    textAlign: 'center',
    marginTop: 40,
    fontWeight: '600',
  },
});
