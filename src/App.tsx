/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  Address,
  AppView,
  CartItem,
  ChatMessage,
  CityName,
  Dish,
  NotificationItem,
  OrdersSubView,
  Restaurant,
  TrackedOrder,
  UserPreferences,
  UserProfile,
} from './types';
import {
  ApiDish,
  ApiOrder,
  ApiRestaurant,
  AuthUser,
  CartApiItem,
  addToCart as apiAddToCart,
  advanceOrderStatus,
  cancelOrder,
  clearAuthToken,
  getAuthToken,
  getCart,
  getDishes,
  getMenu,
  getOrder,
  getProfile,
  placeOrder,
  previewOrder,
  removeFromCart,
  searchRestaurants,
  updatePreferences,
  updateProfile,
} from './api';
import {
  CITY_AREAS,
  CITIES,
  DISHES,
  INITIAL_ADDRESSES,
  INITIAL_CHAT_MESSAGES,
  INITIAL_FAVORITE_DISH_IDS,
  INITIAL_FAVORITE_REST_IDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PREFERENCES,
  INITIAL_PROFILE,
  RESTAURANTS,
} from './data/catalog';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { RightRail } from './components/RightRail';
import { RestaurantDrawer } from './components/RestaurantDrawer';
import { HomeScreen } from './components/screens/HomeScreen';
import { ChatScreen } from './components/screens/ChatScreen';
import { CheckoutScreen } from './components/screens/CheckoutScreen';
import { TrackingScreen } from './components/screens/TrackingScreen';
import { FavoritesScreen } from './components/screens/FavoritesScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import { AuthScreen } from './components/screens/AuthScreen';

const STORAGE_KEY = 'twiggy_genie_state_v1';

interface PersistedState {
  city: CityName;
  preferences: UserPreferences;
  user: UserProfile;
  addresses: Address[];
  favoriteDishIds: string[];
  favoriteRestIds: string[];
  messages: ChatMessage[];
}

function parseJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function mapRestaurant(restaurant: ApiRestaurant): Restaurant {
  const cuisines = parseJsonArray(restaurant.cuisines);
  const city = CITIES.includes(restaurant.city as CityName)
    ? restaurant.city as CityName
    : 'Chennai';
  return {
    id: restaurant.id,
    name: restaurant.name,
    cuisines,
    cuisineLabel: cuisines.join(' • ') || 'Local favorites',
    rating: restaurant.rating || 0,
    etaMin: restaurant.eta_min || 30,
    city,
    area: restaurant.area || CITY_AREAS[city],
    image: RESTAURANTS.find((item) => item.id === restaurant.id)?.image
      || RESTAURANTS[0].image,
    priceForTwo: 450,
    description: `${restaurant.name} is serving fresh dishes from the live menu.`,
  };
}

function mapDish(dish: ApiDish, restaurantName: string): Dish {
  const allergens = parseJsonArray(dish.allergens || '[]');
  const isVeg = dish.veg_type === 'veg';
  const isPeanutFree = !allergens.includes('peanut');
  return {
    id: dish.id,
    name: dish.name,
    restaurantId: dish.restaurant_id,
    restaurantName,
    price: dish.price,
    rating: dish.rating || 0,
    etaMin: dish.prep_minutes || 20,
    image: DISHES.find((item) => item.id === dish.id)?.image
      || DISHES[0].image,
    cuisine: restaurantName,
    isVeg,
    isPeanutFree,
    isSpicy: (dish.spice_level || 0) >= 3,
    isHealthy: (dish.jain_friendly || 0) === 1,
    badge: isVeg ? 'Vegetarian' : 'Chef Choice',
    badgeTone: isVeg ? 'sage' : 'terracotta',
    description: dish.description || 'Freshly prepared from the live menu.',
  };
}

function mapCart(
  items: CartApiItem[],
  dishes: ApiDish[],
  restaurants: ApiRestaurant[],
): CartItem[] {
  const dishMap = new Map(dishes.map((dish) => [dish.id, dish]));
  const restaurantMap = new Map(restaurants.map((restaurant) => [
    restaurant.id,
    restaurant,
  ]));

  return items.map((item) => {
    const dish = dishMap.get(item.dish_id);
    const restaurant = dish
      ? restaurantMap.get(dish.restaurant_id)
      : undefined;
    const allergens = parseJsonArray(dish?.allergens || '[]');
    return {
      id: item.dish_id,
      name: item.name,
      restaurantName: restaurant?.name || 'Restaurant',
      price: item.price,
      quantity: item.quantity,
      image: DISHES.find((entry) => entry.id === item.dish_id)?.image
        || DISHES[0].image,
      isVeg: dish?.veg_type === 'veg',
      isPeanutFree: !allergens.includes('peanut'),
    };
  });
}

function getStatusStep(status: string): number {
  switch (status) {
    case 'ACCEPTED':
      return 0;
    case 'PREPARING':
      return 1;
    case 'OUT_FOR_DELIVERY':
      return 2;
    case 'DELIVERED':
      return 3;
    default:
      return 0;
  }
}

function mapApiOrder(
  order: ApiOrder,
  cart: CartItem[],
  address: Address,
  paymentMethod: string,
  city: CityName,
): TrackedOrder {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return {
    id: String(order.id),
    restaurantName: cart[0]?.restaurantName || 'Restaurant',
    area: address.street,
    city,
    statusStep: getStatusStep(order.status),
    status: order.status,
    etaMins: 26,
    distanceKm: 2.8,
    addressLabel: `${address.label} — ${address.street}`,
    paymentMethod,
    items: cart,
    subtotal,
    deliveryFee: 30,
    taxes: Math.round(subtotal * 0.05),
    total: order.total,
    placedAt: order.created_at,
    courierName: 'Arjun K.',
    courierRating: 4.9,
    courierVehicle: 'TN 09 CX 4821',
    courierNote: 'Your dietary preferences have been verified by the kitchen.',
  };
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

function currentTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function App() {
  const saved = loadPersisted();

  const [activeView, setActiveView] = useState<AppView>('home');
  const [ordersSubView, setOrdersSubView] = useState<OrdersSubView>('preview');

  const [city, setCity] = useState<CityName>(saved.city || 'Chennai');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>(
    saved.preferences || INITIAL_PREFERENCES
  );
  const [user, setUser] = useState<UserProfile>(saved.user || INITIAL_PROFILE);
  const [addresses, setAddresses] = useState<Address[]>(
    saved.addresses || INITIAL_ADDRESSES
  );
  const [favoriteDishIds, setFavoriteDishIds] = useState<string[]>(
    saved.favoriteDishIds || INITIAL_FAVORITE_DISH_IDS
  );
  const [favoriteRestIds, setFavoriteRestIds] = useState<string[]>(
    saved.favoriteRestIds || INITIAL_FAVORITE_REST_IDS
  );
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(
    saved.messages || INITIAL_CHAT_MESSAGES
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const [isSendingChat, setIsSendingChat] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [menuDishes, setMenuDishes] = useState<Dish[]>([]);
  const [apiDishes, setApiDishes] = useState<ApiDish[]>([]);
  const [apiRestaurants, setApiRestaurants] = useState<ApiRestaurant[]>([]);
  const [isLoadingRestaurants, setIsLoadingRestaurants] = useState(false);
  const [isLoadingMenu, setIsLoadingMenu] = useState(false);
  const [isLoadingCart, setIsLoadingCart] = useState(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        city,
        preferences,
        user,
        addresses,
        favoriteDishIds,
        favoriteRestIds,
        messages,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    city,
    preferences,
    user,
    addresses,
    favoriteDishIds,
    favoriteRestIds,
    messages,
  ]);

  async function loadRestaurants(nextCity: CityName) {
    setIsLoadingRestaurants(true);
    try {
      const results = await searchRestaurants(nextCity);
      setApiRestaurants(results);
      setRestaurants(results.map(mapRestaurant));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not load restaurants.');
    } finally {
      setIsLoadingRestaurants(false);
    }
  }

  async function loadCart() {
    if (!getAuthToken()) {
      setCart([]);
      return;
    }
    setIsLoadingCart(true);
    try {
      const [items, dishes, allRestaurants] = await Promise.all([
        getCart(),
        getDishes(),
        searchRestaurants(),
      ]);
      setApiDishes(dishes);
      setApiRestaurants(allRestaurants);
      setCart(mapCart(items, dishes, allRestaurants));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not load your cart.');
    } finally {
      setIsLoadingCart(false);
    }
  }

  async function loadMenu(restaurant: Restaurant) {
    setIsLoadingMenu(true);
    try {
      const response = await getMenu(restaurant.id);
      setMenuDishes(
        response.dishes.map((dish) => mapDish(dish, response.restaurant.name)),
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not load the menu.');
    } finally {
      setIsLoadingMenu(false);
    }
  }

  function profileToPreferences(profile: AuthUser): UserPreferences {
    const allergens = profile.allergens || [];
    return {
      ...preferences,
      vegetarian: profile.diet === 'veg',
      noPeanuts: allergens.includes('peanut'),
      budgetCap: profile.budget || preferences.budgetCap,
    };
  }

  async function hydrateSession() {
    if (!getAuthToken()) return;
    try {
      const profile = await getProfile();
      const nextCity = CITIES.includes(profile.city as CityName)
        ? profile.city as CityName
        : city;
      setUser({
        name: profile.name,
        email: profile.email,
        phone: user.phone,
        tier: 'Genie Plus',
        isLoggedIn: true,
      });
      setCity(nextCity);
      setPreferences(profileToPreferences(profile));
      await Promise.all([
        loadCart(),
        loadRestaurants(nextCity),
      ]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not restore your session.');
    }
  }

  useEffect(() => {
    const handleExpired = () => {
      clearAuthToken();
      setCart([]);
      setTrackedOrder(null);
      setActiveView('auth');
      showToast('Your session expired. Please sign in again.');
    };
    window.addEventListener('twiggy-session-expired', handleExpired);
    if (getAuthToken()) {
      void hydrateSession();
    } else {
      void loadRestaurants(city);
    }
    return () => {
      window.removeEventListener('twiggy-session-expired', handleExpired);
    };
  }, []);

  function showToast(msg: string) {
    setToast(msg);
  }

  function handleNavigate(view: AppView, subView?: OrdersSubView) {
    setActiveView(view);
    if (view === 'orders') {
      if (subView) {
        setOrdersSubView(subView);
      } else {
        setOrdersSubView(cart.length > 0 ? 'preview' : 'tracking');
      }
    }
    setToast(null);
  }

  async function handleAddToCart(dish: Dish) {
    try {
      await apiAddToCart(dish.id);
      await loadCart();
      showToast(`Added ${dish.name} (₹${dish.price}) to your cart.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not add this dish.');
    }
  }

  async function handleUpdateQty(id: string, delta: number) {
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;
    const nextQuantity = item.quantity + delta;
    try {
      await removeFromCart(id);
      if (nextQuantity > 0) {
        await apiAddToCart(id, nextQuantity);
      }
      await loadCart();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update your cart.');
    }
  }

  async function handleRemoveItem(id: string) {
    try {
      await removeFromCart(id);
      await loadCart();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not remove this item.');
    }
  }

  function handleToggleFavoriteDish(id: string) {
    const dish = DISHES.find((d) => d.id === id);
    setFavoriteDishIds((prev) => {
      const exists = prev.includes(id);
      showToast(
        exists
          ? `Removed ${dish?.name || 'dish'} from favorites.`
          : `Saved ${dish?.name || 'dish'} to favorites.`
      );
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }

  function handleToggleFavoriteRest(id: string) {
    const rest = RESTAURANTS.find((r) => r.id === id);
    setFavoriteRestIds((prev) => {
      const exists = prev.includes(id);
      showToast(
        exists
          ? `Removed ${rest?.name || 'restaurant'} from favorites.`
          : `Saved ${rest?.name || 'restaurant'} to favorites.`
      );
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }

  function handleAddAddress(label: string, street: string, note: string) {
    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label,
      street,
      note,
      icon: label.toLowerCase().includes('work')
        ? 'work'
        : label.toLowerCase().includes('home')
          ? 'home'
          : 'pin',
      isDefault: false,
    };
    setAddresses((prev) => [...prev, newAddr]);
    showToast(`Saved "${label}" to your delivery addresses.`);
  }

  function handleSetDefaultAddress(id: string) {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast('Updated default delivery address.');
  }

  function handleDeleteAddress(id: string) {
    setAddresses((prev) => {
      const remaining = prev.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
    showToast('Address removed from saved locations.');
  }

  async function handleConfirmOrder(
    address: Address,
    paymentMethod: string,
    _grandTotal: number,
    _taxes: number,
  ): Promise<TrackedOrder> {
    const preview = await previewOrder();
    const orderId = await placeOrder(
      preview.confirmationId,
      true,
      preview.requiresConfirmation,
    );
    const order = await getOrder(orderId);
    const nextOrder = mapApiOrder(order, cart, address, paymentMethod, city);
    setTrackedOrder(nextOrder);
    setCart([]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Order ${orderId} Confirmed`,
        body: `${nextOrder.restaurantName} is preparing your order.`,
        time: 'Just now',
        read: false,
        tone: 'sage',
      },
      ...prev,
    ]);
    return nextOrder;
  }

  async function handleUpdatePreferences(next: UserPreferences) {
    setPreferences(next);
    try {
      await updatePreferences(
        city,
        next.vegetarian ? 'veg' : 'nonveg',
        next.noPeanuts ? ['peanut'] : [],
        next.budgetCap,
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save preferences.');
    }
  }

  async function handleUpdateProfile(next: UserProfile) {
    try {
      const profile = await updateProfile(next.name, next.email);
      setUser({
        ...next,
        name: profile.name,
        email: profile.email,
        isLoggedIn: true,
      });
      showToast('Profile details updated.');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update profile.');
    }
  }

  async function handleTrackOrder() {
      if (!trackedOrder) return;
      try {
        const order = await getOrder(Number(trackedOrder.id));
        setTrackedOrder((previous) => previous
          ? {
            ...previous,
            status: order.status,
            statusStep: getStatusStep(order.status),
            total: order.total,
          }
          : previous);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Could not track this order.');
      }
  }

  async function handleAdvanceStatus() {
      if (!trackedOrder) return;
      try {
        await advanceOrderStatus(Number(trackedOrder.id));
        await handleTrackOrder();
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Could not update order status.');
      }
  }

  async function handleCancelOrder() {
      if (!trackedOrder) return;
      try {
        await cancelOrder(Number(trackedOrder.id));
        setTrackedOrder((previous) => previous
          ? { ...previous, status: 'CANCELLED' }
          : previous);
        showToast(`Order ${trackedOrder.id} cancelled.`);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Could not cancel this order.');
      }
  }

  function handleSignOut() {
      clearAuthToken();
      setCart([]);
      setTrackedOrder(null);
      setActiveView('auth');
  }

  async function handleSendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || isSendingChat) return;

    setActiveView('chat');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: currentTimeLabel(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsSendingChat(true);

    try {
      const statusLabels = ['Order Confirmed', 'Preparing Food', 'Out for Delivery', 'Delivered'];
      const authToken = getAuthToken();
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          message: text,
          city,
          preferences,
          cartItems: cart.map((i) => ({
            name: i.name,
            restaurantName: i.restaurantName,
            price: i.price,
            quantity: i.quantity,
          })),
          history: nextHistory
            .filter((m) => m.role === 'user' || m.role === 'assistant')
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
          catalog: DISHES.map((d) => ({
            id: d.id,
            name: d.name,
            restaurantName: d.restaurantName,
            price: d.price,
            etaMin: d.etaMin,
            cuisine: d.cuisine,
            isVeg: d.isVeg,
            isPeanutFree: d.isPeanutFree,
            isSpicy: d.isSpicy,
            isHealthy: d.isHealthy,
            description: d.description,
          })),
          trackedOrder: trackedOrder
            ? {
              id: trackedOrder.id,
              etaMins: trackedOrder.etaMins,
              statusLabel: statusLabels[trackedOrder.statusStep] || 'Out for Delivery',
              restaurantName: trackedOrder.restaurantName,
            }
            : undefined,
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        recommendedDishIds?: string[];
        addToCartDishId?: string;
        followUps?: string[];
        error?: string;
      };

      if (!response.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'error',
            text: data.error || 'Could not reach Twiggy Genie right now. Please try again.',
            timestamp: currentTimeLabel(),
          },
        ]);
        return;
      }

      const recs = (data.recommendedDishIds || [])
        .map((id) => DISHES.find((d) => d.id === id))
        .filter((d): d is Dish => Boolean(d));

      if (data.addToCartDishId) {
        const toAdd = DISHES.find((d) => d.id === data.addToCartDishId);
        if (toAdd) {
          handleAddToCart(toAdd);
        }
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'Here are my top picks matching your preferences.',
        recommendations: recs.length > 0 ? recs : undefined,
        followUps: data.followUps && data.followUps.length > 0 ? data.followUps : undefined,
        timestamp: currentTimeLabel(),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'error',
          text: 'Network error while reaching Twiggy Genie. Please check your connection and retry.',
          timestamp: currentTimeLabel(),
        },
      ]);
    } finally {
      setIsSendingChat(false);
    }
  }

  function handleResetChat() {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: `Fresh start! Tell me what you're craving in ${city} and I'll filter strictly for your active preferences (budget ≤ ₹${preferences.budgetCap}).`,
        followUps: [
          'Order something spicy under ₹300',
          'Recommend a healthy lunch',
          'Add Mango Lassi under ₹100',
        ],
        timestamp: currentTimeLabel(),
      },
    ]);
  }

  if (activeView === 'auth') {
    return (
      <AuthScreen
        onAuthenticated={async (profile) => {
          setUser(profile);
          setActiveView('home');
          await hydrateSession();
          showToast(`Welcome, ${profile.name}!`);
        }}
        onCancel={() => setActiveView('home')}
      />
    );
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const showTrackingRightRail =
    activeView === 'orders' && ordersSubView === 'tracking';

  return (
    <div className="min-h-screen w-full bg-surface-canvas text-light-on-surface flex flex-col lg:flex-row">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => handleNavigate(view)}
        cartCount={cartCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          city={city}
          onCityChange={(nextCity) => {
            setCity(nextCity);
            void loadRestaurants(nextCity);
            showToast(`Delivery city switched to ${nextCity}.`);
          }}
          user={user}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onNavigate={handleNavigate}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_304px] gap-gutter-lg px-gutter-lg lg:px-gutter-xl pb-gutter-xl items-start">
          {activeView === 'home' && (
            <HomeScreen
              city={city}
              restaurants={restaurants}
              isLoading={isLoadingRestaurants}
              onSendPrompt={handleSendMessage}
              onSelectRestaurant={(r) => {
                setSelectedRestaurant(r);
                void loadMenu(r);
              }}
              onViewAllRestaurants={() => handleNavigate('favorites')}
              toast={toast}
              onDismissToast={() => setToast(null)}
              onShowToast={showToast}
            />
          )}

          {activeView === 'chat' && (
            <ChatScreen
              messages={messages}
              preferences={preferences}
              isSending={isSendingChat}
              onSendMessage={handleSendMessage}
              onResetChat={handleResetChat}
              onAddToCart={handleAddToCart}
              onShowToast={showToast}
            />
          )}

          {activeView === 'orders' && ordersSubView === 'preview' && (
            <CheckoutScreen
              cart={cart}
              isLoading={isLoadingCart}
              addresses={addresses}
              preferences={preferences}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onConfirmOrder={handleConfirmOrder}
              onSwitchToTracking={() => {
                void handleTrackOrder();
                setOrdersSubView('tracking');
              }}
              onBrowseHome={() => handleNavigate('home')}
            />
          )}

          {activeView === 'orders'
            && ordersSubView === 'tracking'
            && trackedOrder && (
            <TrackingScreen
              order={trackedOrder}
              user={user}
              toast={toast}
              onDismissToast={() => setToast(null)}
              onShowToast={showToast}
              onAdvanceStep={handleAdvanceStatus}
              onCancelOrder={handleCancelOrder}
              onBackToCheckout={() => setOrdersSubView('preview')}
            />
          )}

          {activeView === 'favorites' && (
            <FavoritesScreen
              allDishes={DISHES}
              allRestaurants={RESTAURANTS}
              favoriteDishIds={favoriteDishIds}
              favoriteRestIds={favoriteRestIds}
              onToggleFavoriteDish={handleToggleFavoriteDish}
              onToggleFavoriteRest={handleToggleFavoriteRest}
              onAddToCart={handleAddToCart}
              onSelectRestaurant={(r) => {
                setSelectedRestaurant(r);
                void loadMenu(r);
              }}
              onRestoreDefaults={() => {
                setFavoriteDishIds(INITIAL_FAVORITE_DISH_IDS);
                setFavoriteRestIds(INITIAL_FAVORITE_REST_IDS);
                showToast('Restored your saved favorite dishes and restaurants.');
              }}
              toast={toast}
              onDismissToast={() => setToast(null)}
            />
          )}

          {activeView === 'profile' && (
            <ProfileScreen
              user={user}
              city={city}
              addresses={addresses}
              preferences={preferences}
              onUpdateProfile={handleUpdateProfile}
              onAddAddress={handleAddAddress}
              onSetDefaultAddress={handleSetDefaultAddress}
              onDeleteAddress={handleDeleteAddress}
              onSignOut={handleSignOut}
              toast={toast}
              onDismissToast={() => setToast(null)}
            />
          )}

          <RightRail
            mode={showTrackingRightRail ? 'tracking-summary' : 'cart'}
            cart={cart}
            trackedOrder={trackedOrder}
            preferences={preferences}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onPreviewOrder={() => handleNavigate('orders', 'preview')}
            onAskGenieHelp={() =>
              showToast(
                trackedOrder
                  ? `Twiggy Genie Support is monitoring Order ${trackedOrder.id} — arrives in ${trackedOrder.etaMins} mins.`
                  : 'No active order is currently being tracked.'
              )
            }
            onUpdatePreferences={handleUpdatePreferences}
            onBrowseHome={() => handleNavigate('home')}
          />
        </main>
      </div>

      <RestaurantDrawer
        restaurant={selectedRestaurant}
        dishes={menuDishes}
        isLoading={isLoadingMenu}
        favoriteDishIds={favoriteDishIds}
        favoriteRestIds={favoriteRestIds}
        onClose={() => setSelectedRestaurant(null)}
        onAddToCart={handleAddToCart}
        onToggleFavoriteDish={handleToggleFavoriteDish}
        onToggleFavoriteRest={handleToggleFavoriteRest}
      />
    </div>
  );
}
