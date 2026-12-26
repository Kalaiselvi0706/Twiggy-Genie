import db from './database/db';

export interface SafetyUser {
  id: number;
  diet: string;
  allergens: string;
}

export interface SafetyDish {
  id: string;
  name: string;
  restaurant_id: string;
  restaurant_name: string;
  is_open: number;
  veg_type: string | null;
  jain_friendly: number | null;
  allergens: string | null;
}

export interface SafetyCartItem extends SafetyDish {
  dish_id: string;
  quantity: number;
  price: number;
}

export type SafetyResult =
  | { ok: true }
  | { ok: false; message: string };

export type CartSafetyResult =
  | { ok: true; items: SafetyCartItem[]; total: number }
  | { ok: false; message: string };

const knownAllergens = new Set([
  'gluten',
  'tree_nut',
  'peanut',
  'soy',
  'dairy',
  'egg',
  'shellfish'
]);

function normalizeAllergen(value: string): string | null {
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');

  if (normalized === 'peanuts') return 'peanut';
  if (normalized === 'tree_nuts' || normalized === 'treenuts') {
    return 'tree_nut';
  }

  return knownAllergens.has(normalized) ? normalized : null;
}

function parseAllergens(value: unknown): string[] | null {
  let parsed: unknown = value;

  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value);
    } catch {
      return null;
    }
  }

  if (!Array.isArray(parsed)) return null;

  const normalized: string[] = [];
  for (const allergen of parsed) {
    if (typeof allergen !== 'string') return null;

    const canonical = normalizeAllergen(allergen);
    if (!canonical) return null;
    normalized.push(canonical);
  }

  return normalized;
}

function normalizeDiet(value: string): string | null {
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');

  if (normalized === 'veg' || normalized === 'vegetarian') {
    return 'veg';
  }
  if (normalized === 'jain') return 'jain';
  if (
    normalized === 'eggetarian'
    || normalized === 'egg'
    || normalized === 'vegetarian_eggetarian'
  ) {
    return 'eggetarian';
  }
  if (
    normalized === 'nonveg'
    || normalized === 'non_veg'
    || normalized === 'nonvegetarian'
  ) {
    return 'nonveg';
  }

  return null;
}

export function getSafetyUser(userId: number): SafetyUser | null {
  return db.prepare(`
    SELECT id, diet, allergens
    FROM users
    WHERE id = ?
  `).get(userId) as SafetyUser | null;
}

export function getSafetyDish(dishId: string): SafetyDish | null {
  return db.prepare(`
    SELECT
      dishes.id,
      dishes.name,
      dishes.restaurant_id,
      restaurants.name AS restaurant_name,
      restaurants.is_open,
      dishes.veg_type,
      dishes.jain_friendly,
      dishes.allergens
    FROM dishes
    JOIN restaurants ON dishes.restaurant_id = restaurants.id
    WHERE dishes.id = ?
  `).get(dishId) as SafetyDish | null;
}

export function validateDishSafety(
  user: SafetyUser,
  dish: SafetyDish
): SafetyResult {
  if (!dish.is_open) {
    return {
      ok: false,
      message: `Restaurant ${dish.restaurant_name} is closed and cannot accept orders.`
    };
  }

  const diet = normalizeDiet(user.diet);
  const userAllergens = parseAllergens(user.allergens);
  const dishAllergens = parseAllergens(dish.allergens);

  if (!diet) {
    return {
      ok: false,
      message: `Saved diet preference "${user.diet}" cannot be verified; dish was rejected.`
    };
  }

  if (!userAllergens) {
    return {
      ok: false,
      message: 'Saved allergen information cannot be verified; dish was rejected.'
    };
  }

  if (!dishAllergens) {
    return {
      ok: false,
      message: `Allergen safety cannot be verified for ${dish.name}; dish was rejected.`
    };
  }

  if (
    dish.veg_type !== 'veg'
    && dish.veg_type !== 'egg'
    && dish.veg_type !== 'nonveg'
  ) {
    return {
      ok: false,
      message: `Dietary safety cannot be verified for ${dish.name}; dish was rejected.`
    };
  }

  const violatesDiet =
    (diet === 'veg' && dish.veg_type !== 'veg')
    || (diet === 'eggetarian'
      && dish.veg_type !== 'veg'
      && dish.veg_type !== 'egg')
    || (diet === 'jain'
      && (dish.veg_type !== 'veg' || dish.jain_friendly !== 1));

  if (violatesDiet) {
    return {
      ok: false,
      message: `${dish.name} violates your saved ${diet} diet preference.`
    };
  }

  const conflicts = dishAllergens.filter(
    (allergen) => userAllergens.includes(allergen)
  );

  if (conflicts.length > 0) {
    return {
      ok: false,
      message: `${dish.name} contains your saved allergen(s): ${conflicts.join(', ')}.`
    };
  }

  return { ok: true };
}

export function validateCartSafety(
  user: SafetyUser,
  userId: number
): CartSafetyResult {
  const items = db.prepare(`
    SELECT
      cart_items.dish_id AS id,
      dishes.name,
      cart_items.dish_id,
      dishes.restaurant_id,
      restaurants.name AS restaurant_name,
      restaurants.is_open,
      dishes.veg_type,
      dishes.jain_friendly,
      dishes.allergens,
      dishes.price,
      cart_items.quantity
    FROM cart_items
    JOIN dishes ON cart_items.dish_id = dishes.id
    JOIN restaurants ON dishes.restaurant_id = restaurants.id
    WHERE cart_items.user_id = ?
  `).all(userId) as SafetyCartItem[];

  for (const item of items) {
    const result = validateDishSafety(user, item);
    if (!result.ok) return result;
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return { ok: true, items, total };
}
