import { create } from 'zustand';
import { MealLog, MealType, DailySuggestions } from '../types';
import { getDatabase } from '../services/database';
import { format } from 'date-fns';

interface MealState {
  mealLogs: MealLog[];
  dailySuggestions: DailySuggestions | null;
  isLoaded: boolean;
  loadMealLogs: (babyId: string) => Promise<void>;
  logMeal: (
    babyId: string,
    mealType: MealType,
    foodIds: string[],
    notes?: string,
    hadReaction?: boolean,
    reactionNotes?: string
  ) => Promise<void>;
  setDailySuggestions: (suggestions: DailySuggestions) => void;
  getRecentMeals: (days: number) => MealLog[];
  getMealsForDate: (date: string) => MealLog[];
}

export const useMealStore = create<MealState>((set, get) => ({
  mealLogs: [],
  dailySuggestions: null,
  isLoaded: false,

  loadMealLogs: async (babyId: string) => {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      babyId: string;
      date: string;
      mealType: string;
      foodsEaten: string;
      notes: string;
      hadReaction: number;
      reactionNotes: string;
      timestamp: number;
    }>('SELECT * FROM meal_logs WHERE babyId = ? ORDER BY timestamp DESC', [babyId]);

    const logs: MealLog[] = rows.map((row) => ({
      id: row.id,
      babyId: row.babyId,
      date: row.date,
      mealType: row.mealType as MealType,
      foodsEaten: JSON.parse(row.foodsEaten),
      notes: row.notes,
      hadReaction: row.hadReaction === 1,
      reactionNotes: row.reactionNotes,
      timestamp: row.timestamp,
    }));

    set({ mealLogs: logs, isLoaded: true });
  },

  logMeal: async (babyId, mealType, foodIds, notes = '', hadReaction = false, reactionNotes = '') => {
    const db = await getDatabase();
    const id = Date.now().toString();
    const date = format(new Date(), 'yyyy-MM-dd');
    const timestamp = Date.now();

    await db.runAsync(
      'INSERT INTO meal_logs (id, babyId, date, mealType, foodsEaten, notes, hadReaction, reactionNotes, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, babyId, date, mealType, JSON.stringify(foodIds), notes, hadReaction ? 1 : 0, reactionNotes, timestamp]
    );

    const log: MealLog = {
      id,
      babyId,
      date,
      mealType,
      foodsEaten: foodIds,
      notes,
      hadReaction,
      reactionNotes,
      timestamp,
    };

    set({ mealLogs: [log, ...get().mealLogs] });
  },

  setDailySuggestions: (suggestions: DailySuggestions) => set({ dailySuggestions: suggestions }),

  getRecentMeals: (days: number) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = format(cutoff, 'yyyy-MM-dd');
    return get().mealLogs.filter((m) => m.date >= cutoffStr);
  },

  getMealsForDate: (date: string) => get().mealLogs.filter((m) => m.date === date),
}));
