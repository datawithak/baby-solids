import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../src/constants/colors';
import { useBabyStore } from '../src/store/baby-store';
import { usePantryStore } from '../src/store/pantry-store';
import { useFoodStore } from '../src/store/food-store';

export default function PantryRefreshScreen() {
  const router = useRouter();
  const baby = useBabyStore((s) => s.baby);
  const foods = useFoodStore((s) => s.foods);
  const items = usePantryStore((s) => s.items);
  const setAvailability = usePantryStore((s) => s.setAvailability);
  const markRefreshed = usePantryStore((s) => s.markRefreshed);

  const [checkedIds, setCheckedIds] = useState<Set<string>>(
    new Set(items.filter((i) => i.isAvailable).map((i) => i.foodId))
  );

  const allFoodsSorted = foods.slice().sort((a, b) => {
    const aChecked = checkedIds.has(a.id);
    const bChecked = checkedIds.has(b.id);
    if (aChecked && !bChecked) return -1;
    if (!aChecked && bChecked) return 1;
    return a.name.localeCompare(b.name);
  });

  const toggleFood = (foodId: string) => {
    const next = new Set(checkedIds);
    if (next.has(foodId)) {
      next.delete(foodId);
    } else {
      next.add(foodId);
    }
    setCheckedIds(next);
  };

  const handleDone = async () => {
    if (!baby) return;

    for (const food of foods) {
      const shouldBeAvailable = checkedIds.has(food.id);
      await setAvailability(food.id, baby.id, shouldBeAvailable);
    }

    markRefreshed();
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>Weekly{'\n'}check-in</Text>
        <Text style={styles.subtitle}>
          What's in your kitchen? Last week's items are pre-checked.
        </Text>
        <Text style={styles.count}>{checkedIds.size} items</Text>
      </View>

      <FlatList
        data={allFoodsSorted}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isChecked = checkedIds.has(item.id);
          return (
            <Pressable style={styles.row} onPress={() => toggleFood(item.id)}>
              <View style={styles.rowInfo}>
                <Text style={styles.foodName}>{item.name}</Text>
                {item.isIronRich && <Text style={styles.ironBadge}>Fe</Text>}
              </View>
              <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                {isChecked && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </Pressable>
          );
        }}
      />

      <View style={styles.footer}>
        <Pressable style={styles.doneButton} onPress={handleDone}>
          <Text style={styles.doneText}>DONE</Text>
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
    padding: 24,
    paddingBottom: 14,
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
    fontSize: 14,
    color: Colors.brown,
    lineHeight: 20,
    marginBottom: 10,
  },
  count: {
    fontSize: 14,
    color: Colors.amber,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  list: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cream,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: Colors.neuDark,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  rowInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  foodName: {
    fontSize: 15,
    color: Colors.charcoal,
    fontWeight: '600',
  },
  ironBadge: {
    fontSize: 10,
    color: Colors.amberDark,
    fontWeight: '900',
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
  checkboxChecked: {
    backgroundColor: Colors.amber,
    borderColor: Colors.amber,
  },
  checkmark: {
    color: Colors.charcoal,
    fontWeight: '900',
    fontSize: 13,
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  doneButton: {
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
  doneText: {
    color: Colors.charcoal,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
