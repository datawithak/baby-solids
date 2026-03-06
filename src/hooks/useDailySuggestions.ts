import { useEffect } from 'react';
import { useFoodStore } from '../store/food-store';
import { useBabyStore } from '../store/baby-store';
import { usePantryStore } from '../store/pantry-store';
import { useMealStore } from '../store/meal-store';
import { generateDailySuggestions } from '../engine/meal-engine';
import { getAgeInMonths } from '../types';
import { format } from 'date-fns';

export function useDailySuggestionsHook() {
  const baby = useBabyStore((s) => s.baby);
  const foods = useFoodStore((s) => s.foods);
  const getFoodById = useFoodStore((s) => s.getFoodById);
  const availableFoodIds = usePantryStore((s) => s.getAvailableFoodIds);
  const mealLogs = useMealStore((s) => s.mealLogs);
  const dailySuggestions = useMealStore((s) => s.dailySuggestions);
  const setDailySuggestions = useMealStore((s) => s.setDailySuggestions);

  const generate = () => {
    if (!baby || foods.length === 0) return;

    const pantryFoodIds = availableFoodIds();
    const pantryFoods = pantryFoodIds
      .map((id) => getFoodById(id))
      .filter(Boolean) as typeof foods;

    if (pantryFoods.length === 0) return;

    const ageInMonths = getAgeInMonths(baby.birthDate);
    const today = format(new Date(), 'yyyy-MM-dd');

    const suggestions = generateDailySuggestions(
      pantryFoods,
      ageInMonths,
      baby.allergies,
      mealLogs,
      today
    );

    setDailySuggestions(suggestions);
  };

  useEffect(() => {
    generate();
  }, [baby, foods.length]);

  return { dailySuggestions, regenerate: generate };
}
