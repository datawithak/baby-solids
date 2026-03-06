import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../src/constants/colors';
import { useBabyStore } from '../../src/store/baby-store';
import { TOP_ALLERGENS } from '../../src/constants/allergens';
import { AllergenType } from '../../src/types';

export default function DietaryScreen() {
  const router = useRouter();
  const updateAllergies = useBabyStore((s) => s.updateAllergies);
  const [selectedAllergies, setSelectedAllergies] = useState<Set<string>>(new Set());

  const toggleAllergen = (type: AllergenType) => {
    const next = new Set(selectedAllergies);
    if (next.has(type)) {
      next.delete(type);
    } else {
      next.add(type);
    }
    setSelectedAllergies(next);
  };

  const handleNext = async () => {
    await updateAllergies(Array.from(selectedAllergies));
    router.push('/(onboarding)/pantry-setup');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.step}>STEP 3 OF 4</Text>
        <Text style={styles.title}>Known{'\n'}allergies?</Text>
        <Text style={styles.subtitle}>
          Select confirmed allergies. We'll exclude them from meals. Update anytime.
        </Text>

        <View style={styles.grid}>
          {TOP_ALLERGENS.map((allergen) => (
            <Pressable
              key={allergen.type}
              style={[styles.chip, selectedAllergies.has(allergen.type) && styles.chipSelected]}
              onPress={() => toggleAllergen(allergen.type)}
            >
              <Text style={styles.chipEmoji}>{allergen.emoji}</Text>
              <Text style={[styles.chipText, selectedAllergies.has(allergen.type) && styles.chipTextSelected]}>
                {allergen.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.note}>
          No confirmed allergies? Just tap Next. We'll guide you through safe introductions.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {selectedAllergies.size > 0
              ? `NEXT (${selectedAllergies.size} SELECTED)`
              : 'NO ALLERGIES — NEXT'}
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
  scroll: {
    flex: 1,
    paddingHorizontal: 24,
  },
  content: {
    paddingTop: 60,
    paddingBottom: 28,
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
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.brown,
    marginBottom: 28,
    lineHeight: 22,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.cream,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: Colors.neuDark,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  chipSelected: {
    backgroundColor: Colors.magenta,
    borderColor: Colors.magenta,
    shadowColor: Colors.magenta,
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  chipEmoji: {
    fontSize: 18,
  },
  chipText: {
    fontSize: 14,
    color: Colors.charcoal,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: Colors.white,
  },
  note: {
    fontSize: 13,
    color: Colors.brownLight,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 28,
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
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
