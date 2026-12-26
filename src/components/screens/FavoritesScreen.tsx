import { useMemo, useState } from 'react';
import { Clock, Heart, Search, ShoppingCart, Star, X } from 'lucide-react';
import { Dish, Restaurant } from '../../types';
import { SafeImage } from '../SafeImage';

interface FavoritesScreenProps {
  allDishes: Dish[];
  allRestaurants: Restaurant[];
  favoriteDishIds: string[];
  favoriteRestIds: string[];
  onToggleFavoriteDish: (id: string) => void;
  onToggleFavoriteRest: (id: string) => void;
  onAddToCart: (dish: Dish) => void;
  onSelectRestaurant: (rest: Restaurant) => void;
  onRestoreDefaults: () => void;
  toast: string | null;
  onDismissToast: () => void;
}

type TabFilter = 'all' | 'restaurants' | 'dishes';
type CuisineFilter = 'all' | 'indian' | 'biryani' | 'pizza';

const CUISINES: Array<{ id: CuisineFilter; label: string }> = [
  { id: 'all', label: 'All Cuisines' },
  { id: 'indian', label: 'Indian' },
  { id: 'biryani', label: 'Biryani' },
  { id: 'pizza', label: 'Pizza' },
];

export function FavoritesScreen({
  allDishes,
  allRestaurants,
  favoriteDishIds,
  favoriteRestIds,
  onToggleFavoriteDish,
  onToggleFavoriteRest,
  onAddToCart,
  onSelectRestaurant,
  onRestoreDefaults,
  toast,
  onDismissToast,
}: FavoritesScreenProps) {
  const [tab, setTab] = useState<TabFilter>('all');
  const [cuisine, setCuisine] = useState<CuisineFilter>('all');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const savedDishes = useMemo(
    () =>
      allDishes.filter((d) => {
        if (!favoriteDishIds.includes(d.id)) return false;
        if (cuisine !== 'all' && d.cuisine !== cuisine) return false;
        if (
          q &&
          !d.name.toLowerCase().includes(q) &&
          !d.restaurantName.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      }),
    [allDishes, favoriteDishIds, cuisine, q]
  );

  const savedRestaurants = useMemo(
    () =>
      allRestaurants.filter((r) => {
        if (!favoriteRestIds.includes(r.id)) return false;
        if (cuisine !== 'all' && !r.cuisines.includes(cuisine)) return false;
        if (
          q &&
          !r.name.toLowerCase().includes(q) &&
          !r.cuisineLabel.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      }),
    [allRestaurants, favoriteRestIds, cuisine, q]
  );

  const showDishes = tab === 'all' || tab === 'dishes';
  const showRests = tab === 'all' || tab === 'restaurants';

  return (
    <section className="bg-surface-card border border-border-subtle rounded-2xl p-gutter-lg flex flex-col gap-gutter-lg shadow-sm min-w-0">
      {/* Heading & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md border-b border-border-subtle pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Your Favorite Foods
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-balance">
            Your saved restaurants and dishes, all in one place.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-card-elevated border border-border-subtle self-start"
          role="tablist"
          aria-label="Filter favorites by type"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'restaurants', label: 'Restaurants' },
              { id: 'dishes', label: 'Dishes' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Cuisine Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <label className="flex items-center gap-gutter-sm flex-1 rounded-full bg-surface-card-elevated border border-border-subtle focus-within:border-border-glow px-gutter-md py-gutter-sm">
          <span className="sr-only">Search favorites</span>
          <Search className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved dishes or restaurants..."
            className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-on-surface-variant"
          />
        </label>

        <div className="flex flex-wrap items-center gap-gutter-xs">
          {CUISINES.map((c) => {
            const active = cuisine === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCuisine(c.id)}
                className={`px-gutter-md py-gutter-xs rounded-full border font-label text-label-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sage-tint border-border-glow text-light-primary'
                    : 'bg-surface-card border-border-subtle hover:border-border-glow text-light-on-surface-variant'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Saved Dishes */}
      {showDishes && (
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Saved Dishes
          </h2>
          {savedDishes.length === 0 ? (
            <div className="p-gutter-md rounded-xl bg-surface-card-elevated border border-border-subtle text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No saved dishes match your filter.
              </p>
              {favoriteDishIds.length === 0 && (
                <button
                  type="button"
                  onClick={onRestoreDefaults}
                  className="px-gutter-md py-gutter-xs rounded-full bg-sage-tint border border-border-glow font-label text-label-sm text-light-primary"
                >
                  Restore Saved Favorites
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              {savedDishes.map((dish) => (
                <article
                  key={dish.id}
                  className="h-full rounded-xl bg-surface-card-elevated border border-border-subtle hover:border-border-glow transition-colors overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative">
                      <SafeImage
                        src={dish.image}
                        alt={dish.name}
                        className="w-full h-32 object-cover"
                        fallbackLabel={dish.name}
                      />
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteDish(dish.id)}
                        aria-label={`Remove ${dish.name} from favorites`}
                        className="absolute top-gutter-sm right-gutter-sm w-8 h-8 rounded-full bg-surface-card/95 border border-border-subtle flex items-center justify-center text-accent-coral hover:border-accent-coral shadow-sm transition-colors"
                      >
                        <Heart className="w-4 h-4 fill-accent-coral" />
                      </button>
                    </div>
                    <div className="p-gutter-md flex flex-col gap-gutter-xs">
                      <div className="flex items-start justify-between gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                          {dish.name}
                        </h3>
                        <span className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-on-surface shrink-0 tabular-nums">
                          <Star className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta" />
                          {dish.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {dish.restaurantName}
                      </p>
                      <div className="flex items-center justify-between pt-gutter-xs">
                        <span className="font-label text-label-lg text-light-primary tabular-nums">
                          ₹{dish.price}
                        </span>
                        <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {dish.etaMin} min
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="px-gutter-md pb-gutter-md">
                    <button
                      type="button"
                      onClick={() => onAddToCart(dish)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm hover:bg-forest-hover transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Saved Restaurants */}
      {showRests && (
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Saved Restaurants
          </h2>
          {savedRestaurants.length === 0 ? (
            <div className="p-gutter-md rounded-xl bg-surface-card-elevated border border-border-subtle text-center">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No saved restaurants match your filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              {savedRestaurants.map((rest) => (
                <article
                  key={rest.id}
                  onClick={() => onSelectRestaurant(rest)}
                  className="cursor-pointer h-full rounded-xl bg-surface-card-elevated border border-border-subtle hover:border-border-glow transition-colors overflow-hidden flex flex-col"
                >
                  <div className="relative">
                    <SafeImage
                      src={rest.image}
                      alt={rest.name}
                      className="w-full h-24 object-cover"
                      fallbackLabel={rest.name}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavoriteRest(rest.id);
                      }}
                      aria-label={`Remove ${rest.name} from favorites`}
                      className="absolute top-gutter-sm right-gutter-sm w-8 h-8 rounded-full bg-surface-card/95 border border-border-subtle flex items-center justify-center text-accent-coral hover:border-accent-coral shadow-sm transition-colors"
                    >
                      <Heart className="w-4 h-4 fill-accent-coral" />
                    </button>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-gutter-xs flex-1 justify-between">
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                        {rest.name}
                      </h3>
                      <span className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-on-surface shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta" />
                        {rest.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {rest.cuisineLabel}
                    </p>
                    <div className="flex items-center gap-1 text-light-on-surface-variant">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-body text-body-sm tabular-nums">
                        {rest.etaMin} min
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {toast && (
        <div className="rounded-lg bg-sage-tint border border-border-glow px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md">
          <span className="font-body text-body-sm text-light-primary">{toast}</span>
          <button
            type="button"
            onClick={onDismissToast}
            className="text-light-on-surface-variant hover:text-light-on-surface"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
}
