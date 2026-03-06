// Food categories
export type FoodCategory = 'FRUIT' | 'VEGETABLE' | 'PROTEIN' | 'GRAIN' | 'DAIRY' | 'OTHER';

// Choking risk levels
export type ChokingRisk = 'LOW' | 'MEDIUM' | 'HIGH';

// Top 9 allergens
export type AllergenType = 'MILK' | 'EGG' | 'PEANUT' | 'TREE_NUT' | 'SOY' | 'WHEAT' | 'FISH' | 'SHELLFISH' | 'SESAME';

// Allergen tracking status
export type AllergenStatus = 'NOT_STARTED' | 'INTRODUCED' | 'PASSED' | 'REACTION';

// Meal types
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

// Feeding approach
export type FeedingApproach = 'BLW' | 'PUREE' | 'MIXED';

// Age range for prep instructions
export type AgeRange = '6to8' | '9to12' | '12plus';

// Food item from database
export interface Food {
  id: string;
  name: string;
  category: FoodCategory;
  isIronRich: boolean;
  nutritionHighlights: string;
  ironContentMg: number;
  chokingRisk: ChokingRisk;
  chokingWarning: string | null;
  prep6to8Months: string;
  prep9to12Months: string;
  prep12PlusMonths: string;
  // BLW/Puree specific preps (Phase 3)
  blwPrep6to8Months?: string;
  blwPrep9to12Months?: string;
  blwPrep12PlusMonths?: string;
  pureePrep6to8Months?: string;
  pureePrep9to12Months?: string;
  pureePrep12PlusMonths?: string;
  allergenType: AllergenType | null;
  allergenNote: string | null;
  servingSize: string;
  pairsWith: string[];
  prepImageDescription: string;
}

// Baby profile
export interface Baby {
  id: string;
  name: string;
  birthDate: string; // ISO format yyyy-MM-dd
  feedingApproach: FeedingApproach;
  allergies: string[]; // AllergenType values
  dietaryRestrictions: string[];
}

// Pantry item (food available at home)
export interface PantryItem {
  id: string;
  babyId: string;
  foodId: string;
  isAvailable: boolean;
  addedAt: string; // ISO date
}

// Meal suggestion from engine
export interface MealSuggestion {
  mealType: MealType;
  foods: Food[];
  hasIronRich: boolean;
}

// Daily suggestions (3 meals)
export interface DailySuggestions {
  breakfast: MealSuggestion;
  lunch: MealSuggestion;
  dinner: MealSuggestion;
  date: string; // ISO date
}

// Meal log (what baby actually ate)
export interface MealLog {
  id: string;
  babyId: string;
  date: string; // ISO date
  mealType: MealType;
  foodsEaten: string[]; // food IDs
  notes: string;
  hadReaction: boolean;
  reactionNotes: string;
  timestamp: number;
}

// Allergen tracking log
export interface AllergenLog {
  id: string;
  babyId: string;
  allergenType: AllergenType;
  status: AllergenStatus;
  firstIntroducedDate: string | null;
  lastExposureDate: string | null;
  exposureCount: number;
  reactionNotes: string;
}

// Iron intake status
export interface IronIntakeStatus {
  servingsEaten: number;
  recommendedServings: number;
  isAdequate: boolean;
  message: string;
}

// Helper: get prep for baby's age
export function getPrepForAge(food: Food, ageInMonths: number): string {
  if (ageInMonths < 9) return food.prep6to8Months;
  if (ageInMonths < 12) return food.prep9to12Months;
  return food.prep12PlusMonths;
}

// Helper: get age range from months
export function getAgeRange(ageInMonths: number): AgeRange {
  if (ageInMonths < 9) return '6to8';
  if (ageInMonths < 12) return '9to12';
  return '12plus';
}

// Helper: get baby's age in months from birth date
export function getAgeInMonths(birthDate: string): number {
  const birth = new Date(birthDate);
  const now = new Date();
  const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  return Math.max(0, months);
}

// Helper: display age nicely
export function getAgeDisplay(birthDate: string): string {
  const months = getAgeInMonths(birthDate);
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''}`;
  const years = Math.floor(months / 12);
  const remaining = months % 12;
  if (remaining === 0) return `${years} year${years !== 1 ? 's' : ''}`;
  return `${years} year${years !== 1 ? 's' : ''}, ${remaining} month${remaining !== 1 ? 's' : ''}`;
}

// Recipe nutrition info
export interface RecipeNutrition {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  notes: string;
}

// Recipe from the Indian baby food database
export interface Recipe {
  id: string;           // from filename e.g. "ragi_porridge_6"
  name: string;         // "Ragi Porridge"
  ageMonths: number;    // 6, 7, 8... from folder name
  mealType: MealType;   // BREAKFAST/LUNCH/DINNER from folder
  ingredients: string[];
  preparation: string;
  nutrition: RecipeNutrition;
  source: string;
}

// Helper: check if allergen needs re-exposure (every 3-4 days)
export function needsExposure(log: AllergenLog): boolean {
  if (log.status !== 'INTRODUCED') return false;
  if (!log.lastExposureDate) return true;
  const last = new Date(log.lastExposureDate);
  const now = new Date();
  const daysSince = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  return daysSince >= 3;
}
