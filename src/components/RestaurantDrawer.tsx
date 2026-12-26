import { Clock, Heart, Plus, Star, X } from 'lucide-react';
import { Dish, Restaurant } from '../types';
import { SafeImage } from './SafeImage';

interface RestaurantDrawerProps {
  restaurant: Restaurant | null;
  dishes: Dish[];
  isLoading: boolean;
  favoriteDishIds: string[];
  favoriteRestIds: string[];
  onClose: () => void;
  onAddToCart: (dish: Dish) => void;
  onToggleFavoriteDish: (dishId: string) => void;
  onToggleFavoriteRest: (restId: string) => void;
}

export function RestaurantDrawer({
  restaurant,
  dishes,
  isLoading,
  favoriteDishIds,
  favoriteRestIds,
  onClose,
  onAddToCart,
  onToggleFavoriteDish,
  onToggleFavoriteRest,
}: RestaurantDrawerProps) {
  if (!restaurant) return null;

  const isRestFav = favoriteRestIds.includes(restaurant.id);
  const restDishes = dishes.filter((d) => d.restaurantId === restaurant.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#292D29]/40 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${restaurant.name} menu`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-hidden rounded-t-2xl sm:rounded-2xl bg-surface-card border border-border-subtle shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-44 shrink-0">
          <SafeImage
            src={restaurant.image}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavoriteRest(restaurant.id)}
              aria-label={isRestFav ? 'Remove restaurant from favorites' : 'Save restaurant to favorites'}
              className="w-9 h-9 rounded-full bg-surface-card/95 border border-border-subtle flex items-center justify-center text-accent-coral shadow-sm hover:scale-105 transition-transform"
            >
              <Heart className={`w-4 h-4 ${isRestFav ? 'fill-accent-coral' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close restaurant menu"
              className="w-9 h-9 rounded-full bg-surface-card/95 border border-border-subtle flex items-center justify-center text-light-on-surface shadow-sm hover:bg-surface-card-elevated transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <h2 className="font-headline text-headline-lg">{restaurant.name}</h2>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-white/90 font-body text-body-sm">
              <span>{restaurant.cuisineLabel}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta" />
                {restaurant.rating.toFixed(1)}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {restaurant.etaMin} min
              </span>
              <span>•</span>
              <span className="tabular-nums">₹{restaurant.priceForTwo} for two</span>
            </div>
          </div>
        </div>

        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-variant">
            {restaurant.description}
          </p>

          <div className="flex items-center justify-between border-b border-border-subtle pb-gutter-xs">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Signature Dishes
            </h3>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {restDishes.length} dishes
            </span>
          </div>

          {isLoading && (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Loading menu...
            </p>
          )}
          <div className="flex flex-col gap-gutter-sm">
            {restDishes.map((dish) => {
              const isFav = favoriteDishIds.includes(dish.id);
              return (
                <div
                  key={dish.id}
                  className="p-gutter-md rounded-xl bg-surface-card-elevated border border-border-subtle hover:border-border-glow flex items-center gap-gutter-md transition-colors"
                >
                  <SafeImage
                    src={dish.image}
                    alt={dish.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0 border border-border-subtle"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-title text-title-md text-light-on-surface truncate">
                        {dish.name}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[11px] shrink-0 border ${
                          dish.badgeTone === 'terracotta'
                            ? 'bg-terracotta-tint border-border-subtle text-accent-terracotta-deep'
                            : 'bg-sage-tint border-border-glow text-light-primary'
                        }`}
                      >
                        {dish.badge}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2 mt-0.5">
                      {dish.description}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 font-label text-label-sm">
                      <span className="text-light-primary tabular-nums">₹{dish.price}</span>
                      <span className="inline-flex items-center gap-1 text-light-on-surface-variant tabular-nums">
                        <Star className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta" />
                        {dish.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavoriteDish(dish.id)}
                      aria-label={isFav ? `Remove ${dish.name} from favorites` : `Save ${dish.name}`}
                      className="w-8 h-8 rounded-full bg-surface-card border border-border-subtle flex items-center justify-center text-accent-coral hover:border-accent-coral transition-colors"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-accent-coral' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToCart(dish)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-forest-hover transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
