import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('babysolids.db');
  await initializeTables(db);
  return db;
}

async function initializeTables(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS babies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      birthDate TEXT NOT NULL,
      feedingApproach TEXT NOT NULL DEFAULT 'MIXED',
      allergies TEXT NOT NULL DEFAULT '[]',
      dietaryRestrictions TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS pantry_items (
      id TEXT PRIMARY KEY,
      babyId TEXT NOT NULL,
      foodId TEXT NOT NULL,
      isAvailable INTEGER NOT NULL DEFAULT 1,
      addedAt TEXT NOT NULL,
      FOREIGN KEY (babyId) REFERENCES babies(id)
    );

    CREATE TABLE IF NOT EXISTS meal_logs (
      id TEXT PRIMARY KEY,
      babyId TEXT NOT NULL,
      date TEXT NOT NULL,
      mealType TEXT NOT NULL,
      foodsEaten TEXT NOT NULL DEFAULT '[]',
      notes TEXT NOT NULL DEFAULT '',
      hadReaction INTEGER NOT NULL DEFAULT 0,
      reactionNotes TEXT NOT NULL DEFAULT '',
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (babyId) REFERENCES babies(id)
    );

    CREATE TABLE IF NOT EXISTS allergen_logs (
      id TEXT PRIMARY KEY,
      babyId TEXT NOT NULL,
      allergenType TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NOT_STARTED',
      firstIntroducedDate TEXT,
      lastExposureDate TEXT,
      exposureCount INTEGER NOT NULL DEFAULT 0,
      reactionNotes TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (babyId) REFERENCES babies(id)
    );

    CREATE TABLE IF NOT EXISTS image_cache (
      cacheKey TEXT PRIMARY KEY,
      localUri TEXT NOT NULL,
      createdAt INTEGER NOT NULL
    );
  `);
}
