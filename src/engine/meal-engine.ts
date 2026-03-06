import { Food, FoodCategory, MealType, MealSuggestion, DailySuggestions, MealLog, IronIntakeStatus } from '../types';
import { format, subDays, isAfter, parseISO } from 'date-fns';

/**
 * Generate daily meal suggestions based on available pantry items.
 * Ported from Kotlin MealEngine with same logic:
 * - Prioritizes iron-rich foods (2+ servings/day)
 * - Ensures variety by filtering recently eaten foods
 * - Balances categories across meals
 */
export function generateDailySuggestions(
  pantryFoods: Food[],
  babyAgeMonths: number,
  allergies: string[],
  recentMeals: MealLog[],
  date: string = format(new Date(), 'yyyy-MM-dd')
): DailySuggestions {
  // Filter out foods the baby is allergic to
  const safeFoods = pantryFoods.filter(
    (food) => !food.allergenType || !allergies.includes(food.allergenType)
  );

  // Get foods eaten in recent meals (last 2 days) for variety
  const targetDate = parseISO(date);
  const recentFoodIds = new Set(
    recentMeals
      .filter((meal) => {
        const mealDate = parseISO(meal.date);
        return isAfter(mealDate, subDays(targetDate, 3)) && mealDate < targetDate;
      })
      .flatMap((m) => m.foodsEaten)
  );

  // Categorize foods
  const ironRichFoods = safeFoods.filter((f) => f.isIronRich);
  const proteins = safeFoods.filter((f) => f.category === 'PROTEIN');
  const vegetables = safeFoods.filter((f) => f.category === 'VEGETABLE');
  const fruits = safeFoods.filter((f) => f.category === 'FRUIT');
  const grains = safeFoods.filter((f) => f.category === 'GRAIN');
  const dairy = safeFoods.filter((f) => f.category === 'DAIRY');

  // Age-appropriate max foods per meal:
  // 6-8 months: just starting, 1 food per meal (exploring tastes)
  // 9-12 months: building up, 2 foods per meal
  // 12+ months: established eater, 2-3 foods per meal
  const maxPerMeal = babyAgeMonths < 9 ? 1 : babyAgeMonths < 12 ? 2 : 3;

  // Generate meals ensuring at least 2 iron-rich servings per day
  const breakfast = generateMeal(
    'BREAKFAST',
    safeFoods,
    ironRichFoods,
    [grains, fruits, dairy],
    recentFoodIds,
    true,
    maxPerMeal
  );

  const usedInBreakfast = new Set([...recentFoodIds, ...breakfast.foods.map((f) => f.id)]);
  const lunch = generateMeal(
    'LUNCH',
    safeFoods,
    ironRichFoods,
    [proteins, vegetables, grains],
    usedInBreakfast,
    true,
    maxPerMeal
  );

  const usedInLunch = new Set([...usedInBreakfast, ...lunch.foods.map((f) => f.id)]);
  const dinner = generateMeal(
    'DINNER',
    safeFoods,
    ironRichFoods,
    [proteins, vegetables, grains],
    usedInLunch,
    !breakfast.hasIronRich && !lunch.hasIronRich,
    maxPerMeal
  );

  return { breakfast, lunch, dinner, date };
}

function generateMeal(
  mealType: MealType,
  safeFoods: Food[],
  ironRichFoods: Food[],
  preferredCategories: Food[][],
  recentFoodIds: Set<string>,
  needIronRich: boolean,
  maxFoods: number = 3
): MealSuggestion {
  const selectedFoods: Food[] = [];

  // First, add iron-rich food if needed
  if (needIronRich && ironRichFoods.length > 0) {
    const fresh = ironRichFoods.filter((f) => !recentFoodIds.has(f.id));
    const ironFood = pickRandom(fresh.length > 0 ? fresh : ironRichFoods);
    if (ironFood) selectedFoods.push(ironFood);
  }

  // Add foods from preferred categories, avoiding recent foods
  for (const categoryFoods of preferredCategories) {
    if (selectedFoods.length >= maxFoods) break;

    const available = categoryFoods.filter(
      (f) => !recentFoodIds.has(f.id) && !selectedFoods.some((s) => s.id === f.id)
    );

    if (available.length > 0) {
      const pick = pickRandom(available);
      if (pick) selectedFoods.push(pick);
    } else if (categoryFoods.length > 0 && selectedFoods.length < Math.min(2, maxFoods)) {
      const notSelected = categoryFoods.filter((f) => !selectedFoods.some((s) => s.id === f.id));
      const pick = pickRandom(notSelected);
      if (pick) selectedFoods.push(pick);
    }
  }

  // If we still don't have enough foods, pick from any safe foods
  if (selectedFoods.length === 0 && safeFoods.length > 0) {
    const pick = pickRandom(safeFoods);
    if (pick) selectedFoods.push(pick);
  }

  // Deduplicate
  const unique = selectedFoods.filter(
    (food, index, self) => self.findIndex((f) => f.id === food.id) === index
  );

  return {
    mealType,
    foods: unique,
    hasIronRich: unique.some((f) => f.isIronRich),
  };
}

/**
 * Check if baby is getting enough iron-rich foods.
 */
export function checkIronIntake(
  recentMeals: MealLog[],
  allFoods: Food[],
  daysToCheck: number = 3
): IronIntakeStatus {
  const foodMap = new Map(allFoods.map((f) => [f.id, f]));
  const cutoffDate = subDays(new Date(), daysToCheck);

  const recentIronServings = recentMeals
    .filter((m) => isAfter(parseISO(m.date), cutoffDate))
    .flatMap((m) => m.foodsEaten)
    .filter((foodId) => foodMap.get(foodId)?.isIronRich === true).length;

  const recommendedDaily = 2;
  const recommendedTotal = recommendedDaily * daysToCheck;

  let message: string;
  if (recentIronServings >= recommendedTotal) {
    message = 'Great iron intake!';
  } else if (recentIronServings >= recommendedTotal * 0.7) {
    message = 'Good iron intake, keep it up!';
  } else if (recentIronServings >= recommendedTotal * 0.4) {
    message = 'Try to add more iron-rich foods';
  } else {
    message = 'Iron intake is low - prioritize iron-rich foods';
  }

  return {
    servingsEaten: recentIronServings,
    recommendedServings: recommendedTotal,
    isAdequate: recentIronServings >= recommendedTotal * 0.7,
    message,
  };
}

/**
 * Get food recommendations based on pantry pairings.
 */
export function getRecommendedFoods(
  currentPantryFoodIds: Set<string>,
  allFoods: Food[]
): Food[] {
  const pantryFoods = allFoods.filter((f) => currentPantryFoodIds.has(f.id));
  const pairingIds = new Set(pantryFoods.flatMap((f) => f.pairsWith));

  return allFoods
    .filter((f) => pairingIds.has(f.id) && !currentPantryFoodIds.has(f.id))
    .slice(0, 10);
}

/**
 * Suggest foods not eaten recently for variety.
 */
export function suggestForVariety(
  pantryFoodIds: Set<string>,
  recentMeals: MealLog[],
  allFoods: Food[],
  daysToCheck: number = 7
): Food[] {
  const cutoffDate = subDays(new Date(), daysToCheck);
  const recentlyEaten = new Set(
    recentMeals
      .filter((m) => isAfter(parseISO(m.date), cutoffDate))
      .flatMap((m) => m.foodsEaten)
  );

  return allFoods
    .filter((f) => pantryFoodIds.has(f.id) && !recentlyEaten.has(f.id))
    .slice(0, 5);
}

/**
 * Enrich a food's prep text by replacing vague references
 * ("vegetables", "veggies", "fruits") with the actual companion food names
 * from the meal.
 */
export function enrichPrepText(prep: string, food: Food, companionFoods: Food[]): string {
  const others = companionFoods.filter((f) => f.id !== food.id);
  if (others.length === 0) return prep;

  const veggies = others.filter((f) => f.category === 'VEGETABLE');
  const fruits = others.filter((f) => f.category === 'FRUIT');
  const grains = others.filter((f) => f.category === 'GRAIN');
  const proteins = others.filter((f) => f.category === 'PROTEIN');

  let enriched = prep;

  if (veggies.length > 0) {
    const names = veggies.map((v) => v.name.toLowerCase()).join(' and ');
    enriched = enriched
      .replace(/mashed vegetables/gi, `mashed ${names}`)
      .replace(/with veggies/gi, `with ${names}`)
      .replace(/with vegetables/gi, `with ${names}`);
  }

  if (fruits.length > 0) {
    const names = fruits.map((f) => f.name.toLowerCase()).join(' and ');
    enriched = enriched
      .replace(/with fruits/gi, `with ${names}`)
      .replace(/mashed fruits/gi, `mashed ${names}`);
  }

  if (grains.length > 0) {
    const names = grains.map((g) => g.name.toLowerCase()).join(' and ');
    enriched = enriched
      .replace(/with grains/gi, `with ${names}`)
      .replace(/with cereals/gi, `with ${names}`);
  }

  return enriched;
}

/**
 * Generate a short combo title for a meal, e.g. "Toor Dal + Spinach"
 */
export function getMealComboTitle(foods: Food[]): string {
  return foods.map((f) => f.name).join(' + ');
}

function pickRandom<T>(arr: T[]): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
}
