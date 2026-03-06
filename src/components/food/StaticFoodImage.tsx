import { View, Text, StyleSheet } from 'react-native';
import { FOOD_EMOJI, CATEGORY_EMOJI } from '../../constants/food-images';
import { Colors } from '../../constants/colors';

interface StaticFoodImageProps {
  foodId: string;
  category: string;
  size?: number;
}

export function StaticFoodImage({ foodId, category, size = 40 }: StaticFoodImageProps) {
  const emoji = FOOD_EMOJI[foodId] || CATEGORY_EMOJI[category] || '🥄';

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 4 }]}>
      <Text style={{ fontSize: size * 0.55 }}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.sand,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
