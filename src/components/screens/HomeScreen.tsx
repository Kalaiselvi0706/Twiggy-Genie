import {
  ArrowRight,
  Clock,
  Flame,
  Hand,
  Leaf,
  ShieldCheck,
  Star,
  Truck,
  Utensils,
  Zap,
  X,
} from 'lucide-react';
import { CityName, Restaurant } from '../../types';
import { IMAGES, SUGGESTED_PROMPTS } from '../../data/catalog';
import { SafeImage } from '../SafeImage';
import { ChatComposer } from '../ChatComposer';

interface HomeScreenProps {
  city: CityName;
  restaurants: Restaurant[];
  isLoading: boolean;
  onSendPrompt: (text: string) => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onViewAllRestaurants: () => void;
  toast: string | null;
  onDismissToast: () => void;
  onShowToast: (msg: string) => void;
}

export function HomeScreen({
  city,
  restaurants,
  isLoading,
  onSendPrompt,
  onSelectRestaurant,
  onViewAllRestaurants,
  toast,
  onDismissToast,
  onShowToast,
}: HomeScreenProps) {
  function renderPromptIcon(icon: (typeof SUGGESTED_PROMPTS)[number]['icon']) {
    switch (icon) {
      case 'flame':
        return <Flame className="w-[18px] h-[18px] text-accent-terracotta fill-accent-terracotta/25 shrink-0" />;
      case 'leaf':
        return <Leaf className="w-[18px] h-[18px] text-light-primary fill-light-primary/20 shrink-0" />;
      case 'clock':
        return <Clock className="w-[18px] h-[18px] text-accent-terracotta shrink-0" />;
      case 'utensils':
        return <Utensils className="w-[18px] h-[18px] text-light-primary shrink-0" />;
    }
  }

  return (
    <section className="bg-surface-card border border-border-subtle rounded-2xl p-gutter-lg flex flex-col gap-gutter-lg shadow-sm min-w-0">
      {/* Hero Greeting & Robot Chef */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-gutter-lg">
        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden shrink-0 border border-border-subtle shadow-sm bg-surface-card-elevated">
          <SafeImage
            src={IMAGES.robotChef}
            alt="Twiggy Genie AI robot chef"
            className="w-full h-full object-cover"
            fallbackLabel="Twiggy Genie"
          />
        </div>

        <div className="flex-1 flex flex-col gap-gutter-sm min-w-0 w-full">
          <div>
            <h1 className="font-headline text-headline-lg sm:text-display-lg text-light-on-surface text-balance flex items-center flex-wrap gap-x-2">
              <span>
                Hi! I&apos;m Twiggy <span className="text-light-primary">Genie</span>
              </span>
              <Hand
                className="w-7 h-7 sm:w-8 sm:h-8 text-accent-terracotta fill-accent-terracotta/20 shrink-0"
                aria-hidden="true"
              />
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Your AI-powered food ordering agent
            </p>
          </div>

          {/* 3 Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-xs">
            <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-surface-card-elevated border border-border-subtle">
              <Zap className="w-[18px] h-[18px] text-accent-terracotta shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-light-on-surface">
                Smart Recommendations
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-surface-card-elevated border border-border-subtle">
              <ShieldCheck className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-light-on-surface">
                Diet &amp; Allergy Safe
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-surface-card-elevated border border-border-subtle">
              <Truck className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-light-on-surface">
                Fast Delivery
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Try asking me...
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt.id}
              type="button"
              onClick={() => onSendPrompt(prompt.label)}
              className="group rounded-lg bg-surface-card-elevated border border-border-subtle hover:border-border-glow transition-colors duration-150 px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-md text-left"
            >
              <span className="flex items-center gap-gutter-md min-w-0">
                {renderPromptIcon(prompt.icon)}
                <span className="font-body text-body-md text-light-on-surface">
                  {prompt.label}
                </span>
              </span>
              <ArrowRight
                className="w-[18px] h-[18px] text-light-on-surface-variant group-hover:text-light-primary group-hover:translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Popular Restaurants */}
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Popular Restaurants in {city}
          </h2>
          <button
            type="button"
            onClick={onViewAllRestaurants}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-forest-hover transition-colors whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {isLoading && (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Loading restaurants...
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
          {restaurants.map((rest) => (
            <button
              key={rest.id}
              type="button"
              onClick={() => onSelectRestaurant(rest)}
              className="h-full text-left rounded-lg bg-surface-card border border-border-subtle hover:border-border-glow shadow-sm transition-colors duration-150 overflow-hidden flex flex-col group"
            >
              <div className="w-full h-24 overflow-hidden bg-surface-card-elevated">
                <SafeImage
                  src={rest.image}
                  alt={rest.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  fallbackLabel={rest.name}
                />
              </div>
              <div className="p-gutter-sm flex flex-col gap-gutter-xs flex-1 justify-between w-full">
                <div className="flex items-start justify-between gap-gutter-xs">
                  <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                    {rest.name}
                  </h3>
                  <span className="inline-flex items-center gap-0.5 text-label-sm font-label text-light-on-surface shrink-0 tabular-nums">
                    <Star className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta" />
                    {rest.rating.toFixed(1)}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {rest.cuisineLabel}
                </p>
                <div className="flex items-center gap-1 text-light-on-surface-variant">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-body text-body-sm tabular-nums">{rest.etaMin} min</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Chat Input */}
      <ChatComposer
        placeholder="Tell me what you want to eat..."
        onSubmit={onSendPrompt}
        onToast={onShowToast}
      />

      {toast && (
        <div className="rounded-lg bg-sage-tint border border-border-glow px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md">
          <span className="font-body text-body-sm text-light-primary">{toast}</span>
          <button
            type="button"
            onClick={onDismissToast}
            className="text-light-on-surface-variant hover:text-light-on-surface"
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
}
