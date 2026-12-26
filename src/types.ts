export type AppView =
  | 'home'
  | 'chat'
  | 'orders'
  | 'favorites'
  | 'profile'
  | 'auth';

export type OrdersSubView = 'preview' | 'tracking';

export type CityName = 'Chennai' | 'Bengaluru' | 'Hyderabad' | 'Mumbai';

export interface Restaurant {
  id: string;
  name: string;
  cuisines: string[];
  cuisineLabel: string;
  rating: number;
  etaMin: number;
  city: CityName;
  area: string;
  image: string;
  priceForTwo: number;
  description: string;
}

export interface Dish {
  id: string;
  name: string;
  restaurantId: string;
  restaurantName: string;
  price: number;
  rating: number;
  etaMin: number;
  image: string;
  cuisine: string;
  isVeg: boolean;
  isPeanutFree: boolean;
  isSpicy: boolean;
  isHealthy: boolean;
  isGlutenFree?: boolean;
  badge: string;
  badgeTone: 'sage' | 'terracotta';
  description: string;
}

export interface CartItem {
  id: string;
  name: string;
  restaurantName: string;
  price: number;
  quantity: number;
  image: string;
  isVeg: boolean;
  isPeanutFree: boolean;
}

export interface Address {
  id: string;
  label: string;
  street: string;
  note: string;
  icon: 'home' | 'work' | 'family' | 'pin';
  isDefault: boolean;
}

export interface UserPreferences {
  vegetarian: boolean;
  noPeanuts: boolean;
  vegan: boolean;
  glutenFree: boolean;
  spicyLover: boolean;
  budgetCap: number;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  tier: string;
  isLoggedIn: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  highlight?: string;
  recommendations?: Dish[];
  followUps?: string[];
  timestamp: string;
}

export interface TrackedOrder {
  id: string;
  restaurantName: string;
  area: string;
  city: CityName;
  statusStep: number; // 0: Confirmed, 1: Preparing, 2: Out for Delivery, 3: Delivered
  status?: string;
  etaMins: number;
  distanceKm: number;
  addressLabel: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  total: number;
  placedAt: string;
  courierName: string;
  courierRating: number;
  courierVehicle: string;
  courierNote: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  tone: 'sage' | 'terracotta';
}
