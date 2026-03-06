import { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { useFoodStore } from '../../src/store/food-store';
import { Food, FoodCategory } from '../../src/types';
import { FoodImage } from '../../src/components/food/FoodImage';

const CATEGORIES: { value: FoodCategory | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'FRUIT', label: 'Fruits' },
  { value: 'VEGETABLE', label: 'Veggies' },
  { value: 'PROTEIN', label: 'Protein' },
  { value: 'GRAIN', label: 'Grains' },
  { value: 'DAIRY', label: 'Dairy' },
  { value: 'OTHER', label: 'Other' },
];

const riskColor = {
  LOW: Colors.riskLow,
  MEDIUM: Colors.riskMedium,
  HIGH: Colors.riskHigh,
};

export default function FoodsScreen() {
  const router = useRouter();
  const searchQuery = useFoodStore((s) => s.searchQuery);
  const selectedCategory = useFoodStore((s) => s.selectedCategory);
  const setSearchQuery = useFoodStore((s) => s.setSearchQuery);
  const setSelectedCategory = useFoodStore((s) => s.setSelectedCategory);
  const getFilteredFoods = useFoodStore((s) => s.getFilteredFoods);

  const foods = getFilteredFoods();

  const renderFood = ({ item, index }: { item: Food; index: number }) => {
    // Asymmetric sizing: every 3rd card is taller
    const isTall = index % 3 === 0;

    return (
      <Pressable
        style={[
          styles.card,
          index % 2 === 0 ? { marginRight: 6 } : { marginLeft: 6 },
          isTall && styles.cardTall,
        ]}
        onPress={() => router.push(`/food/${item.id}`)}
      >
        <View style={styles.cardImageWrap}>
          <FoodImage food={item} size={isTall ? 120 : 90} borderRadius={16} />
          <View style={[styles.riskDot, { backgroundColor: riskColor[item.chokingRisk] }]} />
        </View>
        <Text style={styles.foodName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.badges}>
          {item.isIronRich && <Text style={styles.ironBadge}>IRON</Text>}
          {item.allergenType && <Text style={styles.allergenBadge}>{item.allergenType}</Text>}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search foods..."
        placeholderTextColor={Colors.muted}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={styles.categories}>
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.value;
          return (
            <Pressable
              key={cat.label}
              style={[
                styles.chip,
                isActive && styles.chipActive,
              ]}
              onPress={() => setSelectedCategory(cat.value)}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={foods}
        renderItem={renderFood}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>No foods found</Text>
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
  categories: {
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
  columnWrapper: {
    marginBottom: 14,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.cream,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: Colors.neuDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  cardTall: {
    paddingBottom: 20,
  },
  cardImageWrap: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 10,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: 6,
  },
  riskDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'absolute',
    top: 4,
    right: 4,
    borderWidth: 2,
    borderColor: Colors.cream,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  ironBadge: {
    fontSize: 10,
    color: Colors.amberDark,
    backgroundColor: Colors.ironGoldLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
    overflow: 'hidden',
  },
  allergenBadge: {
    fontSize: 10,
    color: Colors.allergenPurple,
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  empty: {
    textAlign: 'center',
    color: Colors.muted,
    marginTop: 48,
    fontSize: 15,
    fontWeight: '600',
  },
});
