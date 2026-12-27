
import db from './db';
import './schema';
import { DISHES, RESTAURANTS } from '../data/catalog';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

interface DatasetRestaurant {
  id: string;
  name: string;
  city: string;
  cuisine: string;
  rating: number;
  is_open: boolean;
}

interface DatasetDish {
  id: string;
  restaurant_id: string;
  name: string;
  veg_type: 'veg' | 'egg' | 'nonveg';
  jain_friendly: boolean;
  allergens: string[];
  price: number;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const datasetDirectory = path.join(__dirname, '../data/twiggy_genie_v1');

function readDataset<T>(fileName: string): T[] {
  const parsed: unknown = JSON.parse(
    readFileSync(path.join(datasetDirectory, fileName), 'utf8')
  );

  if (!Array.isArray(parsed)) {
    throw new Error(`${fileName} must contain a JSON array`);
  }

  return parsed as T[];
}

function isDatasetRestaurant(value: unknown): value is DatasetRestaurant {
  if (!value || typeof value !== 'object') return false;

  const restaurant = value as Partial<DatasetRestaurant>;
  return typeof restaurant.id === 'string'
    && restaurant.id.length > 0
    && typeof restaurant.name === 'string'
    && restaurant.name.length > 0
    && typeof restaurant.city === 'string'
    && restaurant.city.length > 0
    && typeof restaurant.cuisine === 'string'
    && restaurant.cuisine.length > 0
    && typeof restaurant.rating === 'number'
    && Number.isFinite(restaurant.rating)
    && typeof restaurant.is_open === 'boolean';
}

function isDatasetDish(value: unknown): value is DatasetDish {
  if (!value || typeof value !== 'object') return false;

  const dish = value as Partial<DatasetDish>;
  return typeof dish.id === 'string'
    && dish.id.length > 0
    && typeof dish.restaurant_id === 'string'
    && dish.restaurant_id.length > 0
    && typeof dish.name === 'string'
    && dish.name.length > 0
    && (dish.veg_type === 'veg'
      || dish.veg_type === 'egg'
      || dish.veg_type === 'nonveg')
    && typeof dish.jain_friendly === 'boolean'
    && Array.isArray(dish.allergens)
    && dish.allergens.every((allergen) => typeof allergen === 'string')
    && typeof dish.price === 'number'
    && Number.isFinite(dish.price);
}

const restaurants = readDataset<unknown>('restaurants.json')
  .filter(isDatasetRestaurant);
const restaurantIds = new Set(restaurants.map(({ id }) => id));
const dishes = readDataset<unknown>('dishes.json')
  .filter(isDatasetDish)
  .filter(({ restaurant_id }) => restaurantIds.has(restaurant_id));

const insertRestaurant = db.prepare(`
  INSERT INTO restaurants
  (id, name, city, area, cuisines, rating, eta_min, is_open)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    city = excluded.city,
    area = excluded.area,
    cuisines = excluded.cuisines,
    rating = excluded.rating,
    eta_min = excluded.eta_min,
    is_open = excluded.is_open
`);

const insertDish = db.prepare(`
  INSERT INTO dishes
  (id, restaurant_id, name, price, is_veg, is_peanut_free,
   veg_type, jain_friendly, allergens, description)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    restaurant_id = excluded.restaurant_id,
    name = excluded.name,
    price = excluded.price,
    is_veg = excluded.is_veg,
    is_peanut_free = excluded.is_peanut_free,
    veg_type = excluded.veg_type,
    jain_friendly = excluded.jain_friendly,
    allergens = excluded.allergens,
    description = excluded.description
`);

const seedData = db.transaction(() => {
  for (const restaurant of restaurants) {
    insertRestaurant.run(
      restaurant.id,
      restaurant.name,
      restaurant.city,
      null,
      JSON.stringify([restaurant.cuisine]),
      restaurant.rating,
      null,
      restaurant.is_open ? 1 : 0
    );
  }

  for (const dish of dishes) {
    insertDish.run(
      dish.id,
      dish.restaurant_id,
      dish.name,
      dish.price,
      dish.veg_type === 'veg' ? 1 : 0,
      dish.allergens.includes('peanut') ? 0 : 1,
      dish.veg_type,
      dish.jain_friendly ? 1 : 0,
      JSON.stringify(dish.allergens),
      null
    );
  }

  for (const restaurant of RESTAURANTS) {
    insertRestaurant.run(
      restaurant.id,
      restaurant.name,
      restaurant.city,
      restaurant.area,
      JSON.stringify(restaurant.cuisines),
      restaurant.rating,
      restaurant.etaMin,
      1
    );
  }

  for (const dish of DISHES) {
    insertDish.run(
      dish.id,
      dish.restaurantId,
      dish.name,
      dish.price,
      dish.isVeg ? 1 : 0,
      dish.isPeanutFree ? 1 : 0,
      dish.isVeg ? 'veg' : 'nonveg',
      dish.isHealthy ? 1 : 0,
      JSON.stringify(dish.isPeanutFree ? [] : ['peanut']),
      dish.description
    );
  }
});

seedData();

console.log(`Imported ${restaurants.length} restaurants.`);
console.log(`Imported ${dishes.length} dishes.`);
console.log(`Imported ${RESTAURANTS.length} UI restaurants.`);
console.log(`Imported ${DISHES.length} UI dishes.`);
