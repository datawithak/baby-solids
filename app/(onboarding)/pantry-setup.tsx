import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../src/constants/colors';
import { useBabyStore } from '../../src/store/baby-store';
import { useFoodStore } from '../../src/store/food-store';
import { usePantryStore } from '../../src/store/pantry-store';
import { useAllergenStore } from '../../src/store/allergen-store';
import { StaticFoodImage } from '../../src/components/food/StaticFoodImage';
import { preloadFoodImages } from '../../src/services/image-service';
import { Food, FoodCategory, getAgeInMonths, getAgeRange } from '../../src/types';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const CATEGORIES: { value: FoodCategory; label: string; emoji: string }[] = [
  { value: 'FRUIT', label: 'Fruits', emoji: '🍎' },
  { value: 'VEGETABLE', label: 'Vegetables', emoji: '🥦' },
  { value: 'PROTEIN', label: 'Proteins', emoji: '🍗' },
  { value: 'GRAIN', label: 'Grains', emoji: '🌾' },
  { value: 'DAIRY', label: 'Dairy', emoji: '🧀' },
  { value: 'OTHER', label: 'Other', emoji: '🥄' },
];

export default function PantrySetupScreen() {
  const router = useRouter();
  const baby = useBabyStore((s) => s.baby);
  const completeOnboarding = useBabyStore((s) => s.completeOnboarding);
  const foods = useFoodStore((s) => s.foods);
  const addItem = usePantryStore((s) => s.addItem);
  const markRefreshed = usePantryStore((s) => s.markRefreshed);
  const initializeAllergens = useAllergenStore((s) => s.initializeForBaby);
  const [selectedFoods, setSelectedFoods] = useState<Set<string>>(new Set());
  const [expandedCategories, setExpandedCategories] = useState<Set<FoodCategory>>(new Set(['FRUIT']));

  const toggleCategory = (cat: FoodCategory) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const next = new Set(expandedCategories);
    if (next.has(cat)) {
      next.delete(cat);
    } else {
      next.add(cat);
    }
    setExpandedCategories(next);
  };

  const toggleFood = (foodId: string) => {
    const next = new Set(selectedFoods);
    if (next.has(foodId)) {
      next.delete(foodId);
    } else {
      next.add(foodId);
    }
    setSelectedFoods(next);
  };

  const getCategoryCount = (cat: FoodCategory) => {
    return foods.filter((f) => f.category === cat && selectedFoods.has(f.id)).length;
  };

  const handleFinish = async () => {
    if (!baby) return;

    for (const foodId of selectedFoods) {
      await addItem(baby.id, foodId);
    }
    markRefreshed();
    await initializeAllergens(baby.id);
    completeOnboarding();

    const selectedFoodsList = foods.filter((f) => selectedFoods.has(f.id));
    const ageRange = getAgeRange(getAgeInMonths(baby.birthDate));
    preloadFoodImages(selectedFoodsList, baby.feedingApproach, ageRange).catch(() => {});

    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.step}>STEP 4 OF 4</Text>
        <Text style={styles.title}>Stock your{'\n'}pantry</Text>
        <Text style={styles.subtitle}>
          Pick what's in your kitchen. We'll build meals from these.
        </Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
        {CATEGORIES.map((cat) => {
          const categoryFoods = foods.filter((f) => f.category === cat.value);
          if (categoryFoods.length === 0) return null;
          const isExpanded = expandedCategories.has(cat.value);
          const count = getCategoryCount(cat.value);

          return (
            <View key={cat.value} style={styles.accordionSection}>
              <Pressable style={styles.accordionHeader} onPress={() => toggleCategory(cat.value)}>
                <View style={styles.accordionHeaderLeft}>
                  <Text style={styles.accordionEmoji}>{cat.emoji}</Text>
                  <Text style={styles.accordionTitle}>{cat.label}</Text>
                  {count > 0 && (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>{count}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.chevron}>{isExpanded ? '▲' : '▼'}</Text>
              </Pressable>

              {isExpanded && (
                <View style={styles.accordionBody}>
                  {categoryFoods.map((food) => {
                    const isSelected = selectedFoods.has(food.id);
                    return (
                      <Pressable
                        key={food.id}
                        style={[styles.foodItem, isSelected && styles.foodItemSelected]}
                        onPress={() => toggleFood(food.id)}
                      >
                        <StaticFoodImage foodId={food.id} category={food.category} size={36} />
                        <View style={styles.foodInfo}>
                          <Text style={styles.foodName}>{food.name}</Text>
                          {food.isIronRich && <Text style={styles.ironBadge}>IRON</Text>}
                        </View>
                        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                          {isSelected && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.count}>{selectedFoods.size} foods selected</Text>
        <Pressable style={styles.button} onPress={handleFinish}>
          <Text style={styles.buttonText}>
            {selectedFoods.size > 0 ? 'FINISH SETUP' : 'SKIP FOR NOW'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 10,
  },
  step: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.amber,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.charcoal,
    letterSpacing: -1,
    lineHeight: 40,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.brown,
    marginBottom: 14,
    lineHeight: 22,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: 24,
  },
  list: {
    gap: 14,
    paddingBottom: 20,
  },
  accordionSection: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: Colors.neuDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: Colors.charcoal,
  },
  accordionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  accordionEmoji: {
    fontSize: 20,
  },
  accordionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
  countBadge: {
    backgroundColor: Colors.amber,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.charcoal,
  },
  chevron: {
    fontSize: 12,
    color: Colors.amber,
  },
  accordionBody: {
    backgroundColor: Colors.warmWhite,
  },
  foodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  foodItemSelected: {
    backgroundColor: Colors.ironGoldLight,
  },
  foodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  foodName: {
    fontSize: 15,
    color: Colors.charcoal,
    fontWeight: '600',
  },
  ironBadge: {
    fontSize: 9,
    color: Colors.amberDark,
    backgroundColor: Colors.ironGoldLight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
    overflow: 'hidden',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: Colors.amber,
    borderColor: Colors.amber,
  },
  checkmark: {
    color: Colors.charcoal,
    fontWeight: '900',
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  count: {
    fontSize: 14,
    color: Colors.brown,
    textAlign: 'center',
    marginBottom: 14,
    fontWeight: '600',
  },
  button: {
    backgroundColor: Colors.amber,
    paddingVertical: 18,
    borderRadius: 28,
    alignItems: 'center',
    shadowColor: Colors.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonText: {
    color: Colors.charcoal,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
