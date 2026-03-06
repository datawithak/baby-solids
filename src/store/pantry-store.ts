import { create } from 'zustand';
import { PantryItem } from '../types';
import { getDatabase } from '../services/database';
import { format } from 'date-fns';

interface PantryState {
  items: PantryItem[];
  lastRefreshedDate: string | null;
  isLoaded: boolean;
  loadPantry: (babyId: string) => Promise<void>;
  addItem: (babyId: string, foodId: string) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  toggleAvailability: (itemId: string) => Promise<void>;
  setAvailability: (foodId: string, babyId: string, available: boolean) => Promise<void>;
  getAvailableFoodIds: () => string[];
  markRefreshed: () => void;
  isStale: () => boolean;
}

export const usePantryStore = create<PantryState>((set, get) => ({
  items: [],
  lastRefreshedDate: null,
  isLoaded: false,

  loadPantry: async (babyId: string) => {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      babyId: string;
      foodId: string;
      isAvailable: number;
      addedAt: string;
    }>('SELECT * FROM pantry_items WHERE babyId = ?', [babyId]);

    const items: PantryItem[] = rows.map((row) => ({
      id: row.id,
      babyId: row.babyId,
      foodId: row.foodId,
      isAvailable: row.isAvailable === 1,
      addedAt: row.addedAt,
    }));

    set({ items, isLoaded: true });
  },

  addItem: async (babyId: string, foodId: string) => {
    const db = await getDatabase();
    const id = Date.now().toString() + '_' + foodId;
    const now = format(new Date(), 'yyyy-MM-dd');

    // Check if already exists
    const existing = get().items.find((i) => i.foodId === foodId && i.babyId === babyId);
    if (existing) {
      // Just make it available
      await db.runAsync('UPDATE pantry_items SET isAvailable = 1 WHERE id = ?', [existing.id]);
      set({
        items: get().items.map((i) => (i.id === existing.id ? { ...i, isAvailable: true } : i)),
      });
      return;
    }

    await db.runAsync(
      'INSERT INTO pantry_items (id, babyId, foodId, isAvailable, addedAt) VALUES (?, ?, ?, 1, ?)',
      [id, babyId, foodId, now]
    );

    const item: PantryItem = { id, babyId, foodId, isAvailable: true, addedAt: now };
    set({ items: [...get().items, item] });
  },

  removeItem: async (itemId: string) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM pantry_items WHERE id = ?', [itemId]);
    set({ items: get().items.filter((i) => i.id !== itemId) });
  },

  toggleAvailability: async (itemId: string) => {
    const item = get().items.find((i) => i.id === itemId);
    if (!item) return;
    const db = await getDatabase();
    const newVal = item.isAvailable ? 0 : 1;
    await db.runAsync('UPDATE pantry_items SET isAvailable = ? WHERE id = ?', [newVal, itemId]);
    set({
      items: get().items.map((i) =>
        i.id === itemId ? { ...i, isAvailable: !i.isAvailable } : i
      ),
    });
  },

  setAvailability: async (foodId: string, babyId: string, available: boolean) => {
    const item = get().items.find((i) => i.foodId === foodId && i.babyId === babyId);
    if (item) {
      const db = await getDatabase();
      await db.runAsync('UPDATE pantry_items SET isAvailable = ? WHERE id = ?', [
        available ? 1 : 0,
        item.id,
      ]);
      set({
        items: get().items.map((i) =>
          i.id === item.id ? { ...i, isAvailable: available } : i
        ),
      });
    } else if (available) {
      await get().addItem(babyId, foodId);
    }
  },

  getAvailableFoodIds: () =>
    get()
      .items.filter((i) => i.isAvailable)
      .map((i) => i.foodId),

  markRefreshed: () => set({ lastRefreshedDate: format(new Date(), 'yyyy-MM-dd') }),

  isStale: () => {
    const { lastRefreshedDate } = get();
    if (!lastRefreshedDate) return true;
    const last = new Date(lastRefreshedDate);
    const now = new Date();
    const daysSince = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    return daysSince >= 7;
  },
}));
