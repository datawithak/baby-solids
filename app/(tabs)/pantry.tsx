import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { useBabyStore } from '../../src/store/baby-store';
import { usePantryStore } from '../../src/store/pantry-store';
import { useFoodStore } from '../../src/store/food-store';
import { Food, FoodCategory } from '../../src/types';

const CATEGORIES: { value: FoodCategory | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'FRUIT', label: 'Fruits' },
  { value: 'VEGETABLE', label: 'Veggies' },
  { value: 'PROTEIN', label: 'Protein' },
  { value: 'GRAIN', label: 'Grains' },
  { value: 'DAIRY', label: 'Dairy' },
  { value: 'OTHER', label: 'Other' },
];

export default function PantryScreen() {
  const router = useRouter();
  const baby = useBabyStore((s) => s.baby);
  const foods = useFoodStore((s) => s.foods);
  const items = usePantryStore((s) => s.items);
  const addItem = usePantryStore((s) => s.addItem);
  const toggleAvailability = usePantryStore((s) => s.toggleAvailability);
  const loadPantry = usePantryStore((s) => s.loadPantry);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FoodCategory | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (baby) loadPantry(baby.id);
  }, [baby?.id]);

  const pantryFoodIds = new Set(items.map((i) => i.foodId));
  let displayFoods: (Food & { pantryItem?: typeof items[0] })[];

  if (showAll) {
    displayFoods = foods
      .filter((f) => {
        if (activeCategory && f.category !== activeCategory) return false;
        if (searchQuery.trim()) {
          return f.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
        }
        return true;
      })
      .map((f) => ({
        ...f,
        pantryItem: items.find((i) => i.foodId === f.id),
      }));
  } else {
    displayFoods = items
      .map((item) => {
        const food = foods.find((f) => f.id === item.foodId);
        if (!food) return null;
        return { ...food, pantryItem: item };
      })
      .filter(Boolean)
      .filter((f) => {
        if (!f) return false;
        if (activeCategory && f.category !== activeCategory) return false;
        if (searchQuery.trim()) {
          return f.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
        }
        return true;
      }) as (Food & { pantryItem?: typeof items[0] })[];
  }

  const handleToggle = async (food: Food & { pantryItem?: typeof items[0] }) => {
    if (!baby) return;
    if (food.pantryItem) {
      await toggleAvailability(food.pantryItem.id);
    } else {
      await addItem(baby.id, food.id);
    }
  };

  const renderItem = ({ item }: { item: Food & { pantryItem?: typeof items[0] } }) => {
    const isAvailable = item.pantryItem?.isAvailable ?? false;

    return (
      <Pressable style={styles.row} onPress={() => handleToggle(item)}>
        <View style={styles.rowInfo}>
          <Text style={[styles.foodName, !isAvailable && item.pantryItem && styles.foodNameDim]}>
            {item.name}
          </Text>
          {item.isIronRich && <Text style={styles.ironBadge}>Fe</Text>}
        </View>
        <View style={[styles.checkbox, isAvailable && styles.checkboxChecked]}>
          {isAvailable && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Pressable
          style={[styles.modeButton, !showAll && styles.modeActive]}
          onPress={() => setShowAll(false)}
        >
          <Text style={[styles.modeText, !showAll && styles.modeTextActive]}>MY PANTRY</Text>
        </Pressable>
        <Pressable
          style={[styles.modeButton, showAll && styles.modeActive]}
          onPress={() => setShowAll(true)}
        >
          <Text style={[styles.modeText, showAll && styles.modeTextActive]}>ALL FOODS</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search..."
        placeholderTextColor={Colors.muted}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={styles.categories}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.label}
            style={[styles.chip, activeCategory === cat.value && styles.chipActive]}
            onPress={() => setActiveCategory(cat.value)}
          >
            <Text style={[styles.chipText, activeCategory === cat.value && styles.chipTextActive]}>
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={displayFoods}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {showAll ? 'No foods found' : 'Your pantry is empty.\nSwitch to "ALL FOODS" to add items.'}
          </Text>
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
  headerRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: Colors.charcoal,
    borderRadius: 28,
    overflow: 'hidden',
    padding: 3,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 25,
  },
  modeActive: {
    backgroundColor: Colors.amber,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.muted,
    letterSpacing: 1,
  },
  modeTextActive: {
    color: Colors.charcoal,
  },
  search: {
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: Colors.cream,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 15,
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
  categories: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 24,
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.amber,
    borderColor: Colors.amber,
  },
  chipText: {
    fontSize: 12,
    color: Colors.brownLight,
    fontWeight: '700',
  },
  chipTextActive: {
    color: Colors.charcoal,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 28,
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
  foodNameDim: {
    color: Colors.muted,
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
  empty: {
    textAlign: 'center',
    color: Colors.muted,
    marginTop: 48,
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 24,
    fontWeight: '600',
  },
});
