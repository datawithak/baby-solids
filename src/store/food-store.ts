import { create } from 'zustand';
import { Food, FoodCategory } from '../types';
import foodsData from '../data/foods-database.json';

interface FoodState {
  foods: Food[];
  searchQuery: string;
  selectedCategory: FoodCategory | null;
  isLoaded: boolean;
  loadFoods: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: FoodCategory | null) => void;
  getFilteredFoods: () => Food[];
  getFoodById: (id: string) => Food | undefined;
  getIronRichFoods: () => Food[];
  getFoodsByCategory: (category: FoodCategory) => Food[];
}

export const useFoodStore = create<FoodState>((set, get) => ({
  foods: [],
  searchQuery: '',
  selectedCategory: null,
  isLoaded: false,

  loadFoods: () => {
    set({ foods: foodsData as Food[], isLoaded: true });
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),

  setSelectedCategory: (category: FoodCategory | null) => set({ selectedCategory: category }),

  getFilteredFoods: () => {
    const { foods, searchQuery, selectedCategory } = get();
    let filtered = foods;

    if (selectedCategory) {
      filtered = filtered.filter((f) => f.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.nutritionHighlights.toLowerCase().includes(q)
      );
    }

    return filtered;
  },

  getFoodById: (id: string) => get().foods.find((f) => f.id === id),

  getIronRichFoods: () => get().foods.filter((f) => f.isIronRich),

  getFoodsByCategory: (category: FoodCategory) =>
    get().foods.filter((f) => f.category === category),
}));
