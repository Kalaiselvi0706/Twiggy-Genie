import { Heart, Home, MessageSquare, ShoppingBag, Sparkles, User } from 'lucide-react';
import { AppView } from '../types';
import { IMAGES } from '../data/catalog';
import { BrandMark } from './BrandMark';
import { SafeImage } from './SafeImage';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  cartCount: number;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'chat', label: 'New Chat', icon: MessageSquare },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'profile', label: 'Profile', icon: User },
];

export function Sidebar({ activeView, onNavigate, cartCount }: SidebarProps) {
  return (
    <aside className="w-full lg:w-56 shrink-0 bg-surface-sidebar border-b lg:border-b-0 lg:border-r border-border-subtle flex flex-col justify-between p-gutter-lg lg:min-h-screen lg:sticky lg:top-0 lg:h-screen">
      <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex flex-row lg:flex-col items-center justify-center lg:justify-start text-left lg:text-center gap-gutter-sm lg:gap-gutter-xs pt-gutter-xs group"
        >
          <BrandMark size="sm" />
          <div className="flex flex-col lg:items-center">
            <div className="font-headline text-headline-md tracking-tight leading-tight">
              <span className="text-light-on-surface">Twiggy </span>
              <span className="text-light-primary">Genie</span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              AI Food Ordering Agent
            </p>
          </div>
        </button>

        {/* Primary Navigation */}
        <nav
          className="flex flex-row lg:flex-col gap-gutter-sm overflow-x-auto no-scrollbar pb-1 lg:pb-0"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`shrink-0 flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md border transition-colors duration-150 ease-out text-left whitespace-nowrap ${
                  isActive
                    ? 'bg-sage-tint border-border-glow text-light-primary shadow-sm'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface hover:bg-surface-card-elevated'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-light-primary fill-light-primary/20' : ''
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  aria-hidden="true"
                />
                <span className="font-label text-label-lg">{item.label}</span>
                {item.id === 'orders' && cartCount > 0 && (
                  <span className="ml-auto hidden lg:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent-terracotta/15 text-accent-terracotta-deep font-label text-[11px] tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Promo Illustration */}
      <button
        type="button"
        onClick={() => onNavigate('chat')}
        className="hidden lg:flex flex-col items-center text-center gap-gutter-sm pt-gutter-lg group"
      >
        <div className="w-24 h-24 rounded-xl overflow-hidden border border-border-subtle shadow-sm group-hover:border-border-glow transition-colors duration-150">
          <SafeImage
            src={IMAGES.foodBagGlow}
            alt="Glowing AI food bag illustration"
            className="w-full h-full object-cover"
            fallbackLabel="Order with AI"
          />
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <p className="font-headline text-title-md text-light-on-surface group-hover:text-light-primary transition-colors">
            Order with AI
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
            Tell your craving, Genie handles the rest!{' '}
            <Sparkles
              className="inline w-3.5 h-3.5 text-accent-terracotta align-middle -mt-0.5"
              aria-hidden="true"
            />
          </p>
        </div>
      </button>
    </aside>
  );
}
