
import db from './db';

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    city TEXT DEFAULT 'Chennai',
    diet TEXT DEFAULT 'veg',
    allergens TEXT DEFAULT '[]',
    budget INTEGER DEFAULT 500,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
    CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS restaurants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    area TEXT,
    cuisines TEXT,
    rating REAL,
    eta_min INTEGER,
    is_open INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS dishes (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    is_veg INTEGER DEFAULT 0,
    is_peanut_free INTEGER DEFAULT 0,
    veg_type TEXT,
    jain_friendly INTEGER,
    allergens TEXT,
    description TEXT,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'PLACED',
    confirmation_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    dish_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (dish_id) REFERENCES dishes(id)
  );
    CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    dish_id TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (dish_id) REFERENCES dishes(id),
    UNIQUE(user_id, dish_id)
  );
`);

const dishColumns = db.prepare(
  'PRAGMA table_info(dishes)'
).all() as Array<{ name: string }>;
const existingDishColumns = new Set(
  dishColumns.map((column) => column.name)
);

const safetyColumns = [
  ['veg_type', 'TEXT'],
  ['jain_friendly', 'INTEGER'],
  ['allergens', 'TEXT']
] as const;

for (const [name, type] of safetyColumns) {
  if (!existingDishColumns.has(name)) {
    db.exec(`ALTER TABLE dishes ADD COLUMN ${name} ${type}`);
  }
}

console.log('Twiggy database tables created!');
