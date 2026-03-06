import { AllergenType } from '../types';

export const TOP_ALLERGENS: { type: AllergenType; label: string; emoji: string }[] = [
  { type: 'EGG', label: 'Egg', emoji: '🥚' },
  { type: 'PEANUT', label: 'Peanut', emoji: '🥜' },
  { type: 'TREE_NUT', label: 'Tree Nuts', emoji: '🌰' },
  { type: 'MILK', label: 'Milk', emoji: '🥛' },
  { type: 'SOY', label: 'Soy', emoji: '🫘' },
  { type: 'WHEAT', label: 'Wheat', emoji: '🌾' },
  { type: 'FISH', label: 'Fish', emoji: '🐟' },
  { type: 'SHELLFISH', label: 'Shellfish', emoji: '🦐' },
  { type: 'SESAME', label: 'Sesame', emoji: '🫘' },
];
