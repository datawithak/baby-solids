import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { useFoodStore } from '../../src/store/food-store';
import { useBabyStore } from '../../src/store/baby-store';
import { usePantryStore } from '../../src/store/pantry-store';
import { getPrepForAge, getAgeInMonths } from '../../src/types';
import { FoodImage } from '../../src/components/food/FoodImage';

const riskColor = {
  LOW: Colors.riskLow,
  MEDIUM: Colors.riskMedium,
  HIGH: Colors.riskHigh,
};

const riskLabel = {
  LOW: 'Low Risk',
  MEDIUM: 'Medium Risk',
  HIGH: 'High Risk',
};

export default function FoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const food = useFoodStore((s) => s.getFoodById)(id);
  const baby = useBabyStore((s) => s.baby);
  const pantryItems = usePantryStore((s) => s.items);
  const addItem = usePantryStore((s) => s.addItem);
  const getFoodById = useFoodStore((s) => s.getFoodById);

  if (!food) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Food not found</Text>
      </View>
    );
  }

  const ageInMonths = baby ? getAgeInMonths(baby.birthDate) : 7;
  const prep = getPrepForAge(food, ageInMonths);
  const isInPantry = pantryItems.some((p) => p.foodId === food.id && p.isAvailable);
  const pairFoods = food.pairsWith
    .map((pid) => getFoodById(pid))
    .filter(Boolean);

  const handleAddToPantry = async () => {
    if (!baby) return;
    await addItem(baby.id, food.id);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero — large centered food image on clean white */}
      <View style={styles.heroArea}>
        <View style={styles.imageFrame}>
          <FoodImage food={food} size={240} borderRadius={20} />
        </View>
      </View>

      {/* Name + category — editorial style */}
      <Text style={styles.name}>{food.name}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.category}>{food.category}</Text>
        <View style={[styles.riskBadge, { backgroundColor: riskColor[food.chokingRisk] + '18' }]}>
          <View style={[styles.riskDot, { backgroundColor: riskColor[food.chokingRisk] }]} />
          <Text style={[styles.riskBadgeText, { color: riskColor[food.chokingRisk] }]}>
            {riskLabel[food.chokingRisk]}
          </Text>
        </View>
      </View>

      {/* Choking warning if present */}
      {food.chokingWarning && (
        <View style={styles.warningCard}>
          <Text style={styles.warningText}>{food.chokingWarning}</Text>
        </View>
      )}

      {/* Divider */}
      <View style={styles.divider} />

      {/* Age-appropriate Prep */}
      <Section title={`Preparation  ·  ${ageInMonths < 9 ? '6-8' : ageInMonths < 12 ? '9-12' : '12+'}mo`}>
        <Text style={styles.sectionText}>{prep}</Text>
      </Section>

      {/* All Prep Instructions */}
      <Section title="Prep by age">
        <View style={styles.prepCard}>
          <PrepRow label="6-8 months" text={food.prep6to8Months} />
          <View style={styles.prepDivider} />
          <PrepRow label="9-12 months" text={food.prep9to12Months} />
          <View style={styles.prepDivider} />
          <PrepRow label="12+ months" text={food.prep12PlusMonths} />
        </View>
      </Section>

      {/* Nutrition */}
      <Section title="Nutrition">
        <View style={styles.nutritionCard}>
          <Text style={styles.nutritionText}>{food.nutritionHighlights}</Text>
          {food.isIronRich && (
            <View style={styles.ironRow}>
              <View style={styles.ironBadge}>
                <Text style={styles.ironBadgeText}>Fe</Text>
              </View>
              <Text style={styles.ironLabel}>Iron-rich  ·  {food.ironContentMg}mg per serving</Text>
            </View>
          )}
          <Text style={styles.serving}>Serving: {food.servingSize}</Text>
        </View>
      </Section>

      {/* Allergen Info */}
      {food.allergenType && (
        <Section title="Allergen info">
          <View style={styles.allergenCard}>
            <Text style={styles.allergenType}>{food.allergenType}</Text>
            {food.allergenNote && <Text style={styles.allergenNote}>{food.allergenNote}</Text>}
          </View>
        </Section>
      )}

      {/* Pairs With */}
      {pairFoods.length > 0 && (
        <Section title="Pairs with">
          <View style={styles.pairsRow}>
            {pairFoods.map((pf) => (
              <Pressable
                key={pf!.id}
                style={styles.pairChip}
                onPress={() => router.push(`/food/${pf!.id}`)}
              >
                <Text style={styles.pairChipText}>{pf!.name}</Text>
              </Pressable>
            ))}
          </View>
        </Section>
      )}

      {/* Pantry Action */}
      {!isInPantry && baby && (
        <Pressable style={styles.addButton} onPress={handleAddToPantry}>
          <Text style={styles.addButtonText}>Add to Pantry</Text>
        </Pressable>
      )}
      {isInPantry && (
        <View style={styles.inPantryBanner}>
          <Text style={styles.inPantryText}>In your pantry</Text>
        </View>
      )}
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

function PrepRow({ label, text }: { label: string; text: string }) {
  return (
    <View style={styles.prepRow}>
      <Text style={styles.prepLabel}>{label}</Text>
      <Text style={styles.prepText}>{text}</Text>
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
    paddingTop: 8,
    paddingBottom: 24,
    backgroundColor: Colors.cream,
  },
  imageFrame: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  name: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.charcoal,
    letterSpacing: -0.5,
    paddingHorizontal: 24,
    paddingTop: 20,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 16,
  },
  category: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.brownLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 6,
  },
  riskDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  warningCard: {
    marginHorizontal: 24,
    backgroundColor: Colors.ironGoldLight,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: Colors.brown,
    lineHeight: 20,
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
  prepCard: {
    backgroundColor: Colors.cream,
    borderRadius: 16,
    padding: 18,
  },
  prepRow: {
    gap: 4,
    paddingVertical: 4,
  },
  prepDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 10,
  },
  prepLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.charcoal,
  },
  prepText: {
    fontSize: 14,
    color: Colors.brownLight,
    lineHeight: 20,
  },
  nutritionCard: {
    backgroundColor: Colors.cream,
    borderRadius: 16,
    padding: 18,
  },
  nutritionText: {
    fontSize: 14,
    color: Colors.brown,
    lineHeight: 20,
  },
  ironRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  ironBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.amber,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ironBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
  },
  ironLabel: {
    fontSize: 13,
    color: Colors.brown,
    fontWeight: '500',
  },
  serving: {
    fontSize: 13,
    color: Colors.muted,
    marginTop: 12,
  },
  allergenCard: {
    backgroundColor: '#F5F0FA',
    padding: 18,
    borderRadius: 16,
  },
  allergenType: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.allergenPurple,
    marginBottom: 4,
  },
  allergenNote: {
    fontSize: 14,
    color: Colors.brown,
    lineHeight: 20,
  },
  pairsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pairChip: {
    backgroundColor: Colors.cream,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pairChipText: {
    fontSize: 13,
    color: Colors.charcoal,
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: Colors.charcoal,
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: 'center',
    marginHorizontal: 24,
    marginTop: 8,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  inPantryBanner: {
    backgroundColor: Colors.sageLight,
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: 'center',
    marginHorizontal: 24,
    marginTop: 8,
  },
  inPantryText: {
    color: Colors.charcoal,
    fontSize: 14,
    fontWeight: '600',
  },
  error: {
    fontSize: 16,
    color: Colors.danger,
    textAlign: 'center',
    marginTop: 40,
    fontWeight: '600',
  },
});
