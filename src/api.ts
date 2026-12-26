const AUTH_TOKEN_KEY = 'twiggy_genie_auth_token';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getAuthToken(): string | null {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  sessionStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken(): void {
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiError('Network error. Please check your connection.', 0);
  }

  let data: T & { message?: string; error?: string };
  try {
    data = await response.json() as T & { message?: string; error?: string };
  } catch {
    throw new ApiError('The server returned an invalid response.', response.status);
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthToken();
      window.dispatchEvent(new Event('twiggy-session-expired'));
    }
    throw new ApiError(
      data.message || data.error || 'The request could not be completed.',
      response.status,
    );
  }

  return data;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  city: string;
  diet: string;
  allergens: string[];
  budget: number;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export async function signup(
  name: string,
  email: string,
  password: string,
): Promise<void> {
  await apiRequest<{ success: boolean }>('/api/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await apiRequest<LoginResponse>('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(response.token);
  return response;
}

export async function getProfile(): Promise<AuthUser> {
  const response = await apiRequest<{ user: AuthUser }>('/api/profile');
  return response.user;
}

export async function updateProfile(
  name: string,
  email: string,
): Promise<AuthUser> {
  const response = await apiRequest<{ user: AuthUser }>('/api/profile', {
    method: 'PUT',
    body: JSON.stringify({ name, email }),
  });
  return response.user;
}

export async function updatePreferences(
  city: string,
  diet: string,
  allergens: string[],
  budget: number,
): Promise<void> {
  await apiRequest<{ success: boolean }>('/api/preferences', {
    method: 'PUT',
    body: JSON.stringify({ city, diet, allergens, budget }),
  });
}

export interface CartApiItem {
  dish_id: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export async function getCart(): Promise<CartApiItem[]> {
  const response = await apiRequest<{ items: CartApiItem[] }>('/api/cart');
  return response.items;
}

export async function addToCart(dishId: string, quantity = 1): Promise<void> {
  await apiRequest<{ success: boolean }>('/api/cart/add', {
    method: 'POST',
    body: JSON.stringify({ dishId, quantity }),
  });
}

export async function removeFromCart(dishId: string): Promise<void> {
  await apiRequest<{ success: boolean }>(`/api/cart/remove/${encodeURIComponent(dishId)}`, {
    method: 'DELETE',
  });
}

export interface PreviewOrderResponse {
  confirmationId: string;
  items: Array<{
    dish_id: string;
    name: string;
    price: number;
    quantity: number;
    subtotal: number;
  }>;
  total: number;
  requiresConfirmation: boolean;
}

export async function previewOrder(): Promise<PreviewOrderResponse> {
  return apiRequest<PreviewOrderResponse>('/api/orders/preview', {
    method: 'POST',
  });
}

export async function placeOrder(
  confirmationId: string,
  confirmed: boolean,
  confirmedOver2000: boolean,
): Promise<number> {
  const response = await apiRequest<{ orderId: number }>('/api/orders/place', {
    method: 'POST',
    body: JSON.stringify({
      confirmationId,
      confirmed,
      confirmedOver2000,
    }),
  });
  return response.orderId;
}

export interface ApiOrder {
  id: number;
  total: number;
  status: string;
  created_at: string;
}

export async function getOrder(orderId: number): Promise<ApiOrder> {
  const response = await apiRequest<{ order: ApiOrder }>(`/api/orders/${orderId}`);
  return response.order;
}

export async function cancelOrder(orderId: number): Promise<void> {
  await apiRequest<{ success: boolean }>(`/api/orders/${orderId}/cancel`, {
    method: 'PUT',
  });
}

export async function advanceOrderStatus(orderId: number): Promise<string> {
  const response = await apiRequest<{ status: string }>(
    `/api/orders/${orderId}/status`,
    { method: 'PUT' },
  );
  return response.status;
}

export interface ApiRestaurant {
  id: string;
  name: string;
  city: string;
  area: string | null;
  cuisines: string;
  rating: number;
  eta_min: number;
  is_open: number;
}

export async function searchRestaurants(city?: string): Promise<ApiRestaurant[]> {
  const query = city ? `?city=${encodeURIComponent(city)}` : '';
  const response = await apiRequest<{ restaurants: ApiRestaurant[] }>(
    `/api/restaurants${query}`,
  );
  return response.restaurants;
}

export interface ApiDish {
  id: string;
  restaurant_id: string;
  name: string;
  price: number;
  veg_type: string | null;
  jain_friendly: number | null;
  allergens: string | null;
  description: string | null;
  rating: number | null;
  prep_minutes: number | null;
  spice_level: number | null;
}

export async function getMenu(
  restaurantId: string,
): Promise<{ restaurant: ApiRestaurant; dishes: ApiDish[] }> {
  return apiRequest(`/api/restaurants/${encodeURIComponent(restaurantId)}/menu`);
}

export async function getDishes(): Promise<ApiDish[]> {
  const response = await apiRequest<{ dishes: ApiDish[] }>('/api/dishes');
  return response.dishes;
}
