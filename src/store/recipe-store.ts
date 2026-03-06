import { create } from 'zustand';
import { Recipe, MealType } from '../types';
import recipesData from '../data/recipes-database.json';

interface RecipeState {
  recipes: Recipe[];
  searchQuery: string;
  selectedMealType: MealType | null;
  selectedAgeMonths: number | null;
  isLoaded: boolean;
  loadRecipes: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedMealType: (mealType: MealType | null) => void;
  setSelectedAgeMonths: (age: number | null) => void;
  getFilteredRecipes: () => Recipe[];
  getRecipeById: (id: string) => Recipe | undefined;
  getRecipesForAge: (ageMonths: number) => Recipe[];
  getRecipesByMealType: (mealType: MealType) => Recipe[];
  getRecipesByIngredient: (ingredient: string) => Recipe[];
}

export const useRecipeStore = create<RecipeState>((set, get) => ({
  recipes: [],
  searchQuery: '',
  selectedMealType: null,
  selectedAgeMonths: null,
  isLoaded: false,

  loadRecipes: () => {
    set({ recipes: recipesData as Recipe[], isLoaded: true });
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),

  setSelectedMealType: (mealType: MealType | null) => set({ selectedMealType: mealType }),

  setSelectedAgeMonths: (age: number | null) => set({ selectedAgeMonths: age }),

  getFilteredRecipes: () => {
    const { recipes, searchQuery, selectedMealType, selectedAgeMonths } = get();
    let filtered = recipes;

    if (selectedMealType) {
      filtered = filtered.filter((r) => r.mealType === selectedMealType);
    }

    // Age filter uses exact match so a 10-month baby sees only 10-month recipes
    if (selectedAgeMonths !== null) {
      filtered = filtered.filter((r) => r.ageMonths === selectedAgeMonths);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    }

    return filtered;
  },

  getRecipeById: (id: string) => get().recipes.find((r) => r.id === id),

  getRecipesForAge: (ageMonths: number) =>
    get().recipes.filter((r) => r.ageMonths <= ageMonths),

  getRecipesByMealType: (mealType: MealType) =>
    get().recipes.filter((r) => r.mealType === mealType),

  getRecipesByIngredient: (ingredient: string) => {
    const q = ingredient.toLowerCase();
    return get().recipes.filter((r) =>
      r.ingredients.some((ing) => ing.toLowerCase().includes(q))
    );
  },
}));
