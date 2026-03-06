#!/usr/bin/env node
/**
 * Consolidates individual recipe JSON files from recipes/food/
 * into a single src/data/recipes-database.json.
 *
 * Folder structure: recipes/food/{N}_months/{meal_type}/{recipe_name}.json
 * Example:          recipes/food/6_months/breakfast/ragi_porridge.json
 *
 * Re-run whenever new recipes are added:  npm run build-recipes
 */

const fs = require('fs');
const path = require('path');

const RECIPES_DIR = path.join(__dirname, '..', 'recipes', 'food');
const OUTPUT_FILE = path.join(__dirname, '..', 'src', 'data', 'recipes-database.json');

const VALID_MEAL_TYPES = new Set(['breakfast', 'lunch', 'dinner', 'snack']);

const recipes = [];
const seenIds = new Set();

// Walk recipes/food/{age_folder}/{meal_folder}/{file}.json
const ageFolders = fs.readdirSync(RECIPES_DIR).filter((d) =>
  fs.statSync(path.join(RECIPES_DIR, d)).isDirectory()
);

for (const ageFolder of ageFolders) {
  // Extract age number from folder name like "6_months"
  const ageMatch = ageFolder.match(/^(\d+)_months?$/);
  if (!ageMatch) {
    console.warn(`Skipping unrecognized age folder: ${ageFolder}`);
    continue;
  }
  const ageMonths = parseInt(ageMatch[1], 10);

  const agePath = path.join(RECIPES_DIR, ageFolder);
  const mealFolders = fs.readdirSync(agePath).filter((d) =>
    fs.statSync(path.join(agePath, d)).isDirectory()
  );

  for (const mealFolder of mealFolders) {
    if (!VALID_MEAL_TYPES.has(mealFolder.toLowerCase())) {
      console.warn(`Skipping unrecognized meal folder: ${ageFolder}/${mealFolder}`);
      continue;
    }
    const mealType = mealFolder.toUpperCase();

    const mealPath = path.join(agePath, mealFolder);
    const files = fs.readdirSync(mealPath).filter((f) => f.endsWith('.json'));

    for (const file of files) {
      const id = path.basename(file, '.json');

      if (seenIds.has(id)) {
        console.error(`ERROR: Duplicate recipe id "${id}" found in ${ageFolder}/${mealFolder}/${file}`);
        process.exit(1);
      }
      seenIds.add(id);

      const filePath = path.join(mealPath, file);
      const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

      recipes.push({
        id,
        name: raw.name,
        ageMonths,
        mealType,
        ingredients: raw.ingredients,
        preparation: raw.preparation,
        nutrition: raw.nutrition,
        source: raw.source,
      });
    }
  }
}

// Sort by ageMonths then name for stable output
recipes.sort((a, b) => a.ageMonths - b.ageMonths || a.name.localeCompare(b.name));

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(recipes, null, 2) + '\n');

console.log(`Built ${recipes.length} recipes → ${path.relative(process.cwd(), OUTPUT_FILE)}`);
