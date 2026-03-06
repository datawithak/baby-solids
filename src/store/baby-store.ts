import { create } from 'zustand';
import { Baby, FeedingApproach } from '../types';
import { getDatabase } from '../services/database';

interface BabyState {
  baby: Baby | null;
  isLoaded: boolean;
  onboardingComplete: boolean;
  loadBaby: () => Promise<void>;
  createBaby: (name: string, birthDate: string) => Promise<void>;
  updateFeedingApproach: (approach: FeedingApproach) => Promise<void>;
  updateAllergies: (allergies: string[]) => Promise<void>;
  updateDietaryRestrictions: (restrictions: string[]) => Promise<void>;
  completeOnboarding: () => void;
}

export const useBabyStore = create<BabyState>((set, get) => ({
  baby: null,
  isLoaded: false,
  onboardingComplete: false,

  loadBaby: async () => {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{
      id: string;
      name: string;
      birthDate: string;
      feedingApproach: string;
      allergies: string;
      dietaryRestrictions: string;
    }>('SELECT * FROM babies LIMIT 1');

    if (row) {
      set({
        baby: {
          id: row.id,
          name: row.name,
          birthDate: row.birthDate,
          feedingApproach: row.feedingApproach as FeedingApproach,
          allergies: JSON.parse(row.allergies),
          dietaryRestrictions: JSON.parse(row.dietaryRestrictions),
        },
        isLoaded: true,
        onboardingComplete: true,
      });
    } else {
      set({ isLoaded: true });
    }
  },

  createBaby: async (name: string, birthDate: string) => {
    const db = await getDatabase();
    const id = Date.now().toString();
    const baby: Baby = {
      id,
      name,
      birthDate,
      feedingApproach: 'MIXED',
      allergies: [],
      dietaryRestrictions: [],
    };

    await db.runAsync(
      'INSERT INTO babies (id, name, birthDate, feedingApproach, allergies, dietaryRestrictions) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, birthDate, 'MIXED', '[]', '[]']
    );

    set({ baby });
  },

  updateFeedingApproach: async (approach: FeedingApproach) => {
    const { baby } = get();
    if (!baby) return;
    const db = await getDatabase();
    await db.runAsync('UPDATE babies SET feedingApproach = ? WHERE id = ?', [approach, baby.id]);
    set({ baby: { ...baby, feedingApproach: approach } });
  },

  updateAllergies: async (allergies: string[]) => {
    const { baby } = get();
    if (!baby) return;
    const db = await getDatabase();
    await db.runAsync('UPDATE babies SET allergies = ? WHERE id = ?', [
      JSON.stringify(allergies),
      baby.id,
    ]);
    set({ baby: { ...baby, allergies } });
  },

  updateDietaryRestrictions: async (restrictions: string[]) => {
    const { baby } = get();
    if (!baby) return;
    const db = await getDatabase();
    await db.runAsync('UPDATE babies SET dietaryRestrictions = ? WHERE id = ?', [
      JSON.stringify(restrictions),
      baby.id,
    ]);
    set({ baby: { ...baby, dietaryRestrictions: restrictions } });
  },

  completeOnboarding: () => set({ onboardingComplete: true }),
}));
