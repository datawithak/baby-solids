import { create } from 'zustand';
import { AllergenLog, AllergenType, AllergenStatus } from '../types';
import { getDatabase } from '../services/database';
import { format } from 'date-fns';
import { TOP_ALLERGENS } from '../constants/allergens';
import { scheduleAllergenReminder } from '../services/notifications';

interface AllergenState {
  logs: AllergenLog[];
  isLoaded: boolean;
  loadAllergenLogs: (babyId: string) => Promise<void>;
  initializeForBaby: (babyId: string) => Promise<void>;
  introduceAllergen: (babyId: string, allergenType: AllergenType) => Promise<void>;
  logExposure: (babyId: string, allergenType: AllergenType) => Promise<void>;
  markPassed: (babyId: string, allergenType: AllergenType) => Promise<void>;
  markReaction: (babyId: string, allergenType: AllergenType, notes: string) => Promise<void>;
  getLogForAllergen: (allergenType: AllergenType) => AllergenLog | undefined;
}

export const useAllergenStore = create<AllergenState>((set, get) => ({
  logs: [],
  isLoaded: false,

  loadAllergenLogs: async (babyId: string) => {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      babyId: string;
      allergenType: string;
      status: string;
      firstIntroducedDate: string | null;
      lastExposureDate: string | null;
      exposureCount: number;
      reactionNotes: string;
    }>('SELECT * FROM allergen_logs WHERE babyId = ?', [babyId]);

    const logs: AllergenLog[] = rows.map((row) => ({
      id: row.id,
      babyId: row.babyId,
      allergenType: row.allergenType as AllergenType,
      status: row.status as AllergenStatus,
      firstIntroducedDate: row.firstIntroducedDate,
      lastExposureDate: row.lastExposureDate,
      exposureCount: row.exposureCount,
      reactionNotes: row.reactionNotes,
    }));

    set({ logs, isLoaded: true });
  },

  initializeForBaby: async (babyId: string) => {
    const db = await getDatabase();
    const existing = await db.getAllAsync('SELECT * FROM allergen_logs WHERE babyId = ?', [babyId]);
    if (existing.length > 0) return;

    const logs: AllergenLog[] = [];
    for (const allergen of TOP_ALLERGENS) {
      const id = `${babyId}_${allergen.type}`;
      await db.runAsync(
        'INSERT INTO allergen_logs (id, babyId, allergenType, status, exposureCount, reactionNotes) VALUES (?, ?, ?, ?, 0, ?)',
        [id, babyId, allergen.type, 'NOT_STARTED', '']
      );
      logs.push({
        id,
        babyId,
        allergenType: allergen.type,
        status: 'NOT_STARTED',
        firstIntroducedDate: null,
        lastExposureDate: null,
        exposureCount: 0,
        reactionNotes: '',
      });
    }
    set({ logs });
  },

  introduceAllergen: async (babyId: string, allergenType: AllergenType) => {
    const db = await getDatabase();
    const today = format(new Date(), 'yyyy-MM-dd');
    await db.runAsync(
      'UPDATE allergen_logs SET status = ?, firstIntroducedDate = ?, lastExposureDate = ?, exposureCount = 1 WHERE babyId = ? AND allergenType = ?',
      ['INTRODUCED', today, today, babyId, allergenType]
    );
    set({
      logs: get().logs.map((l) =>
        l.babyId === babyId && l.allergenType === allergenType
          ? { ...l, status: 'INTRODUCED' as AllergenStatus, firstIntroducedDate: today, lastExposureDate: today, exposureCount: 1 }
          : l
      ),
    });
    // Schedule re-exposure reminder in 3 days
    const label = TOP_ALLERGENS.find((a) => a.type === allergenType)?.label ?? allergenType;
    scheduleAllergenReminder(label);
  },

  logExposure: async (babyId: string, allergenType: AllergenType) => {
    const db = await getDatabase();
    const today = format(new Date(), 'yyyy-MM-dd');
    const log = get().logs.find((l) => l.babyId === babyId && l.allergenType === allergenType);
    const newCount = (log?.exposureCount ?? 0) + 1;
    await db.runAsync(
      'UPDATE allergen_logs SET lastExposureDate = ?, exposureCount = ? WHERE babyId = ? AND allergenType = ?',
      [today, newCount, babyId, allergenType]
    );
    set({
      logs: get().logs.map((l) =>
        l.babyId === babyId && l.allergenType === allergenType
          ? { ...l, lastExposureDate: today, exposureCount: newCount }
          : l
      ),
    });
    // Schedule next re-exposure reminder
    const label = TOP_ALLERGENS.find((a) => a.type === allergenType)?.label ?? allergenType;
    scheduleAllergenReminder(label);
  },

  markPassed: async (babyId: string, allergenType: AllergenType) => {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE allergen_logs SET status = ? WHERE babyId = ? AND allergenType = ?',
      ['PASSED', babyId, allergenType]
    );
    set({
      logs: get().logs.map((l) =>
        l.babyId === babyId && l.allergenType === allergenType
          ? { ...l, status: 'PASSED' as AllergenStatus }
          : l
      ),
    });
  },

  markReaction: async (babyId: string, allergenType: AllergenType, notes: string) => {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE allergen_logs SET status = ?, reactionNotes = ? WHERE babyId = ? AND allergenType = ?',
      ['REACTION', notes, babyId, allergenType]
    );
    set({
      logs: get().logs.map((l) =>
        l.babyId === babyId && l.allergenType === allergenType
          ? { ...l, status: 'REACTION' as AllergenStatus, reactionNotes: notes }
          : l
      ),
    });
  },

  getLogForAllergen: (allergenType: AllergenType) =>
    get().logs.find((l) => l.allergenType === allergenType),
}));
