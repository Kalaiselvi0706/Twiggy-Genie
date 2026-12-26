import { useState } from 'react';
import {
  ArrowRight,
  Ban,
  Banknote,
  Check,
  Headphones,
  Info,
  Leaf,
  Minus,
  Pencil,
  Plus,
  ReceiptText,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { CartItem, TrackedOrder, UserPreferences } from '../types';
import { SafeImage } from './SafeImage';

interface RightRailProps {
  mode: 'cart' | 'tracking-summary';
  cart: CartItem[];
  trackedOrder: TrackedOrder | null;
  preferences: UserPreferences;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onPreviewOrder: () => void;
  onAskGenieHelp: () => void;
  onUpdatePreferences: (next: UserPreferences) => void;
  onBrowseHome: () => void;
}

export function RightRail({
  mode,
  cart,
  trackedOrder,
  preferences,
  onUpdateQty,
  onRemoveItem,
  onPreviewOrder,
  onAskGenieHelp,
  onUpdatePreferences,
  onBrowseHome,
}: RightRailProps) {
  const [editingPrefs, setEditingPrefs] = useState(false);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = itemCount > 0 ? 30 : 0;
  const total = subtotal + deliveryFee;

  if (mode === 'tracking-summary' && !trackedOrder) {
    return null;
  }

  return (
    <aside className="flex flex-col gap-gutter-lg min-w-0">
      {mode === 'tracking-summary' ? (
        <section className="rounded-2xl bg-surface-card border border-border-subtle p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <ReceiptText className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Order Summary
              </h2>
            </div>
            <span className="font-label text-label-sm text-light-primary">Paid</span>
          </header>

          <div className="flex flex-col gap-gutter-md">
            {trackedOrder?.items.map((item) => (
              <div key={item.id} className="flex items-center gap-gutter-sm">
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-border-subtle"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-title text-title-md text-light-on-surface truncate">
                    {item.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Qty {item.quantity} • ₹{item.price * item.quantity}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border-subtle pt-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">Subtotal</span>
              <span className="font-body text-body-md text-light-on-surface tabular-nums">
                ₹{trackedOrder?.subtotal}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Delivery Fee
              </span>
              <span className="font-body text-body-md text-light-on-surface tabular-nums">
                ₹{trackedOrder?.deliveryFee}
              </span>
            </div>
            <div className="flex items-center justify-between pt-gutter-xs">
              <span className="font-headline text-headline-md text-light-on-surface">
                Total Paid
              </span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                ₹{trackedOrder?.total}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onAskGenieHelp}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-forest-hover transition-colors duration-150 whitespace-nowrap"
          >
            <Headphones className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span>Ask Genie Help</span>
          </button>
        </section>
      ) : (
        <section className="rounded-2xl bg-surface-card border border-border-subtle p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
          <header className="flex items-center gap-gutter-sm">
            <ShoppingCart className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Your Cart (<span className="tabular-nums">{itemCount}</span>)
            </h2>
          </header>

          {cart.length === 0 ? (
            <div className="rounded-xl bg-surface-card-elevated border border-border-subtle p-gutter-md text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Your cart is empty. Ask Genie or pick a dish to get started.
              </p>
              <button
                type="button"
                onClick={onBrowseHome}
                className="px-gutter-md py-gutter-xs rounded-full bg-sage-tint border border-border-glow font-label text-label-sm text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"
              >
                Explore Dishes
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-gutter-sm">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover shrink-0 border border-border-subtle"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-title-md text-light-on-surface truncate">
                        {item.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {item.restaurantName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                        ₹{item.price * item.quantity}
                      </span>
                      <div className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-card-elevated border border-border-subtle px-gutter-sm py-gutter-xs">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="text-light-on-surface-variant hover:text-light-primary transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="font-label text-label-sm text-light-on-surface px-gutter-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="text-light-primary hover:text-forest-hover transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-light-on-surface-variant hover:text-accent-coral transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border-subtle pt-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">Subtotal</span>
              <span className="font-body text-body-md text-light-on-surface tabular-nums">
                ₹{subtotal}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
                <span>Delivery Fee</span>
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-body text-body-md text-light-on-surface tabular-nums">
                ₹{deliveryFee}
              </span>
            </div>
            <div className="flex items-center justify-between pt-gutter-xs">
              <span className="font-headline text-headline-md text-light-on-surface">Total</span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                ₹{total}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onPreviewOrder}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-forest-hover transition-colors duration-150 whitespace-nowrap"
          >
            <ShoppingCart className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span>Preview Order</span>
            <ArrowRight className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Your Preferences Panel */}
      <section className="rounded-2xl bg-surface-card border border-border-subtle p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <Leaf className="w-[18px] h-[18px] text-light-primary fill-light-primary/20" aria-hidden="true" />
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Your Preferences
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setEditingPrefs((v) => !v)}
            aria-label={editingPrefs ? 'Done editing preferences' : 'Edit preferences'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-surface-card-elevated transition-colors"
          >
            {editingPrefs ? (
              <Check className="w-4 h-4 text-light-primary" aria-hidden="true" />
            ) : (
              <Pencil className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </header>

        <div className="flex flex-wrap gap-gutter-sm">
          <button
            type="button"
            aria-pressed={preferences.vegetarian}
            onClick={() =>
              onUpdatePreferences({ ...preferences, vegetarian: !preferences.vegetarian })
            }
            className={`inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full border font-label text-label-sm transition-colors duration-150 ${
              preferences.vegetarian
                ? 'bg-sage-tint border-border-glow text-light-on-surface'
                : 'bg-surface-card-elevated border-border-subtle text-light-on-surface-variant opacity-70'
            }`}
          >
            <Leaf className="w-3.5 h-3.5 text-light-primary fill-light-primary/20" aria-hidden="true" />
            <span>Vegetarian</span>
          </button>

          <button
            type="button"
            aria-pressed={preferences.noPeanuts}
            onClick={() =>
              onUpdatePreferences({ ...preferences, noPeanuts: !preferences.noPeanuts })
            }
            className={`inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full border font-label text-label-sm transition-colors duration-150 ${
              preferences.noPeanuts
                ? 'bg-sage-tint border-border-glow text-light-on-surface'
                : 'bg-surface-card-elevated border-border-subtle text-light-on-surface-variant opacity-70'
            }`}
          >
            <Ban className="w-3.5 h-3.5 text-accent-coral" aria-hidden="true" />
            <span>No Peanuts</span>
          </button>

          <button
            type="button"
            onClick={() => setEditingPrefs((v) => !v)}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-sage-tint border border-border-glow text-light-on-surface font-label text-label-sm tabular-nums transition-colors duration-150 hover:border-light-primary"
          >
            <Banknote className="w-3.5 h-3.5 text-accent-terracotta" aria-hidden="true" />
            <span>Budget ≤ ₹{preferences.budgetCap}</span>
          </button>

          {(preferences.vegan || preferences.glutenFree || preferences.spicyLover) && (
            <>
              {preferences.vegan && (
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ ...preferences, vegan: false })}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-sage-tint border border-border-glow text-light-on-surface font-label text-label-sm"
                >
                  Vegan
                </button>
              )}
              {preferences.glutenFree && (
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ ...preferences, glutenFree: false })}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-sage-tint border border-border-glow text-light-on-surface font-label text-label-sm"
                >
                  Gluten-Free
                </button>
              )}
              {preferences.spicyLover && (
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ ...preferences, spicyLover: false })}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-terracotta-tint border border-border-subtle text-accent-terracotta-deep font-label text-label-sm"
                >
                  Extra Spicy
                </button>
              )}
            </>
          )}
        </div>

        {editingPrefs && (
          <div className="pt-gutter-sm border-t border-border-subtle flex flex-col gap-gutter-md">
            <div className="flex flex-wrap gap-gutter-xs">
              <button
                type="button"
                onClick={() =>
                  onUpdatePreferences({ ...preferences, vegan: !preferences.vegan })
                }
                className={`px-3 py-1 rounded-full border font-label text-label-sm transition-colors ${
                  preferences.vegan
                    ? 'bg-light-primary text-white border-light-primary'
                    : 'bg-surface-card-elevated text-light-on-surface-variant border-border-subtle'
                }`}
              >
                Vegan
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdatePreferences({ ...preferences, glutenFree: !preferences.glutenFree })
                }
                className={`px-3 py-1 rounded-full border font-label text-label-sm transition-colors ${
                  preferences.glutenFree
                    ? 'bg-light-primary text-white border-light-primary'
                    : 'bg-surface-card-elevated text-light-on-surface-variant border-border-subtle'
                }`}
              >
                Gluten-Free
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdatePreferences({ ...preferences, spicyLover: !preferences.spicyLover })
                }
                className={`px-3 py-1 rounded-full border font-label text-label-sm transition-colors ${
                  preferences.spicyLover
                    ? 'bg-accent-terracotta text-white border-accent-terracotta'
                    : 'bg-surface-card-elevated text-light-on-surface-variant border-border-subtle'
                }`}
              >
                Extra Spicy
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between font-label text-label-sm text-light-on-surface">
                <span>Max Order Budget</span>
                <span className="text-light-primary tabular-nums">₹{preferences.budgetCap}</span>
              </div>
              <input
                type="range"
                min={250}
                max={1500}
                step={50}
                value={preferences.budgetCap}
                onChange={(e) =>
                  onUpdatePreferences({
                    ...preferences,
                    budgetCap: Number(e.target.value),
                  })
                }
                className="w-full accent-[#24543D]"
              />
            </label>
          </div>
        )}
      </section>
    </aside>
  );
}
