import { useState } from 'react';
import { View, Image, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Food } from '../../types';
import { useFoodImage } from '../../hooks/useFoodImage';
import { Colors } from '../../constants/colors';

const CATEGORY_EMOJI: Record<string, string> = {
  FRUIT: '🍎',
  VEGETABLE: '🥦',
  PROTEIN: '🍗',
  GRAIN: '🌾',
  DAIRY: '🧀',
  OTHER: '🥄',
};

interface FoodImageProps {
  food: Food | undefined;
  size?: number;
  borderRadius?: number;
}

export function FoodImage({ food, size = 80, borderRadius = 12 }: FoodImageProps) {
  const { uri, loading: hookLoading } = useFoodImage(food);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const emoji = food ? (CATEGORY_EMOJI[food.category] || '🥄') : '🥄';

  if (hookLoading) {
    return (
      <View style={[styles.placeholder, { width: size, height: size, borderRadius }]}>
        <ActivityIndicator size="small" color={Colors.amber} />
      </View>
    );
  }

  if (!uri || imageError) {
    return (
      <View style={[styles.placeholder, { width: size, height: size, borderRadius }]}>
        <Text style={{ fontSize: size * 0.45 }}>{emoji}</Text>
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size, borderRadius, overflow: 'hidden' }}>
      {imageLoading && (
        <View style={[styles.placeholder, { width: size, height: size, borderRadius, position: 'absolute', zIndex: 1 }]}>
          <Text style={{ fontSize: size * 0.45 }}>{emoji}</Text>
        </View>
      )}
      <Image
        source={{ uri }}
        style={[styles.image, { width: size, height: size, borderRadius }]}
        resizeMode="cover"
        onLoadEnd={() => setImageLoading(false)}
        onError={() => setImageError(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: Colors.sand,
  },
  placeholder: {
    backgroundColor: Colors.sand,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
