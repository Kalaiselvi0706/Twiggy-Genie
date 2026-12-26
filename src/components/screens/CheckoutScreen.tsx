import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Briefcase,
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  Home,
  Leaf,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Store,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';
import { Address, CartItem, TrackedOrder, UserPreferences } from '../../types';
import { SafeImage } from '../SafeImage';

interface CheckoutScreenProps {
  cart: CartItem[];
  isLoading: boolean;
  addresses: Address[];
  preferences: UserPreferences;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onConfirmOrder: (
    address: Address,
    paymentMethod: string,
    grandTotal: number,
    taxes: number,
  ) => Promise<TrackedOrder>;
  onSwitchToTracking: () => void;
  onBrowseHome: () => void;
}

const PAYMENT_OPTIONS = [
  {
    id: 'upi',
    label: 'UPI',
    desc: 'GPay, PhonePe, or BHIM instant pay',
    value: 'UPI (GPay / PhonePe)',
    icon: QrCode,
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    desc: 'Pay cash or UPI at your doorstep',
    value: 'Cash on Delivery',
    icon: Banknote,
  },
  {
    id: 'card',
    label: 'Card',
    desc: 'HDFC Visa •••• 4829',
    value: 'Card (•••• 4829)',
    icon: CreditCard,
  },
];

export function CheckoutScreen({
  cart,
  isLoading,
  addresses,
  preferences,
  onUpdateQty,
  onRemoveItem,
  onConfirmOrder,
  onSwitchToTracking,
  onBrowseHome,
}: CheckoutScreenProps) {
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState<string>(defaultAddr?.id || '');
  const [paymentValue, setPaymentValue] = useState<string>(PAYMENT_OPTIONS[0].value);
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<TrackedOrder | null>(null);

  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = itemCount > 0 ? 30 : 0;
  const taxes = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + deliveryFee + taxes;

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) || defaultAddr;

  const primaryRestaurant = cart[0]?.restaurantName || "Meghana's Food Court";

  function renderAddressIcon(icon: Address['icon'], active: boolean) {
    const cls = `w-[18px] h-[18px] shrink-0 mt-0.5 ${
      active ? 'text-light-primary' : 'text-light-on-surface-variant'
    }`;
    if (icon === 'work') return <Briefcase className={cls} />;
    if (icon === 'family') return <Users className={cls} />;
    if (icon === 'pin') return <MapPin className={cls} />;
    return <Home className={cls} />;
  }

  async function handleConfirm() {
    if (!safetyConfirmed || cart.length === 0 || !activeAddress) {
      setWarning(
        'Please confirm your allergy and dietary safety preferences and ensure your cart has at least one item.'
      );
      return;
    }
    setWarning(null);
    setIsPlacing(true);
    try {
      const created = await onConfirmOrder(
        activeAddress,
        paymentValue,
        grandTotal,
        taxes,
      );
      setConfirmedOrder(created);
    } catch (error) {
      setWarning(error instanceof Error
        ? error.message
        : 'Could not place your order.');
    } finally {
      setIsPlacing(false);
    }
  }

  if (confirmedOrder) {
    return (
      <section className="bg-surface-card border border-border-subtle rounded-2xl p-gutter-lg shadow-sm">
        <div className="flex flex-col items-center text-center gap-gutter-lg py-gutter-xl px-gutter-md">
          <div className="w-20 h-20 rounded-full bg-sage-tint border border-border-glow flex items-center justify-center shadow-sm">
            <BadgeCheck className="w-10 h-10 text-light-primary" aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-gutter-xs max-w-lg items-center">
            <span className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-sage-tint border border-border-glow font-label text-label-sm text-light-primary tabular-nums">
              <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Confirmation ID: {confirmedOrder.id}</span>
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface pt-gutter-xs">
              Order Confirmed!
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-balance">
              {confirmedOrder.restaurantName} has received your order and is preparing it{' '}
              {preferences.noPeanuts ? 'peanut-free' : 'fresh to order'}. Estimated arrival in 24–28 mins.
            </p>
          </div>

          <div className="w-full max-w-lg p-gutter-lg rounded-xl bg-surface-card-elevated border border-border-subtle flex flex-col gap-gutter-sm text-left">
            <div className="flex items-start justify-between gap-4">
              <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                Delivering to
              </span>
              <span className="font-label text-label-sm text-light-on-surface text-right">
                {confirmedOrder.addressLabel}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Payment
              </span>
              <span className="font-label text-label-sm text-light-on-surface">
                {confirmedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border-subtle pt-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">
                Total Amount
              </span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                ₹{confirmedOrder.total}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-gutter-md">
            <button
              type="button"
              onClick={onSwitchToTracking}
              className="inline-flex items-center gap-2 px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-forest-hover transition-colors"
            >
              <span>Track Live Delivery</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmedOrder(null)}
              className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm rounded-full bg-surface-card-elevated border border-border-glow text-light-on-surface font-label text-label-lg hover:bg-sage-tint transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Order Preview</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-surface-card border border-border-subtle rounded-2xl p-gutter-lg flex flex-col gap-gutter-lg shadow-sm min-w-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-border-subtle pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm flex-wrap">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Review Your Order
            </h1>
            <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-sage-tint border border-border-glow font-label text-label-sm text-light-primary">
              <ReceiptText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Preview</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 font-title text-title-md text-light-on-surface">
              <Store className="w-4 h-4 text-accent-terracotta" aria-hidden="true" />
              <span>{primaryRestaurant}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-body text-body-md text-light-on-surface-variant tabular-nums">
              <Clock className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span>Est. 24–28 mins</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchToTracking}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-terracotta-tint border border-border-subtle text-accent-terracotta-deep font-label text-label-sm hover:border-accent-terracotta transition-colors whitespace-nowrap"
        >
          <span>View Live Delivery</span>
        </button>
      </div>

      {/* Order Items */}
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">Order Items</h2>
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        {isLoading && (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Loading your cart...
          </p>
        )}

        {cart.length === 0 ? (
          <div className="p-gutter-lg rounded-xl bg-surface-card-elevated border border-border-subtle text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Your cart is empty right now. Add dishes from Home, Favorites, or Twiggy Genie Chat.
            </p>
            <button
              type="button"
              onClick={onBrowseHome}
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-forest-hover transition-colors"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md rounded-xl bg-surface-card-elevated border border-border-subtle hover:border-border-glow transition-colors"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0 border border-border-subtle"
                  />
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {item.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      {item.isVeg && (
                        <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-primary">
                          <Leaf className="w-3.5 h-3.5 fill-light-primary/20" aria-hidden="true" />
                          <span>Vegetarian</span>
                        </span>
                      )}
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        ₹{item.price} each
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-gutter-md shrink-0">
                  <div className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-card border border-border-subtle px-gutter-sm py-gutter-xs">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      aria-label={`Decrease ${item.name} quantity`}
                      className="text-light-on-surface-variant hover:text-light-primary transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-label text-label-sm text-light-on-surface px-gutter-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="text-light-primary hover:text-forest-hover transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="font-label text-label-lg text-light-on-surface w-16 text-right tabular-nums">
                    ₹{item.price * item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="text-light-on-surface-variant hover:text-accent-coral transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delivery Address & Payment Method Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg">
        {/* Address Selection */}
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Delivery Address
          </h2>
          <div className="flex flex-col gap-gutter-sm" role="radiogroup" aria-label="Select delivery address">
            {addresses.map((addr) => {
              const active = activeAddress?.id === addr.id;
              return (
                <button
                  key={addr.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`text-left p-gutter-md rounded-xl border flex items-start gap-gutter-sm transition-colors ${
                    active
                      ? 'bg-sage-tint border-border-glow shadow-sm'
                      : 'bg-surface-card-elevated border-border-subtle hover:border-border-glow'
                  }`}
                >
                  {renderAddressIcon(addr.icon, active)}
                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface">
                        {addr.label}
                      </span>
                      {active ? (
                        <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                      )}
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {addr.street}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Payment Method */}
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Payment Method
          </h2>
          <div className="flex flex-col gap-gutter-sm" role="radiogroup" aria-label="Select payment method">
            {PAYMENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = paymentValue === opt.value;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPaymentValue(opt.value)}
                  className={`text-left p-gutter-md rounded-xl border flex items-center gap-gutter-sm transition-colors ${
                    active
                      ? 'bg-sage-tint border-border-glow shadow-sm'
                      : 'bg-surface-card-elevated border-border-subtle hover:border-border-glow'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      active ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-light-on-surface">
                      {opt.label}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {opt.desc}
                    </span>
                  </div>
                  {active ? (
                    <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Allergy & Dietary Safety Confirmation */}
      <div className="p-gutter-md rounded-xl bg-sage-tint border border-border-glow flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-start gap-gutter-md">
          <div className="w-10 h-10 rounded-lg bg-surface-card border border-border-glow flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-light-primary" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-md text-light-on-surface">
              Allergy &amp; Dietary Safety Verified
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              Twiggy Genie confirmed your dishes match your active dietary guardrails
              ({preferences.vegetarian ? 'Vegetarian' : 'All'}
              {preferences.noPeanuts ? ', Peanut-Free' : ''}) at {primaryRestaurant}.
            </p>
          </div>
        </div>
        <label className="inline-flex items-center gap-gutter-sm shrink-0 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={safetyConfirmed}
            onChange={(e) => setSafetyConfirmed(e.target.checked)}
            className="w-5 h-5 rounded accent-[#24543D]"
          />
          <span className="font-label text-label-sm text-light-on-surface">I confirm</span>
        </label>
      </div>

      {/* Bill Details & CTA */}
      <div className="p-gutter-lg rounded-xl bg-surface-card-elevated border border-border-subtle flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface">Bill Details</h2>
        <div className="flex flex-col gap-gutter-xs border-b border-border-subtle pb-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-light-on-surface-variant">
              Item Total
            </span>
            <span className="font-body text-body-md text-light-on-surface tabular-nums">
              ₹{subtotal}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-light-on-surface-variant">
              Delivery Fee
            </span>
            <span className="font-body text-body-md text-light-on-surface tabular-nums">
              ₹{deliveryFee}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-light-on-surface-variant">
              Taxes &amp; GST (5%)
            </span>
            <span className="font-body text-body-md text-light-on-surface tabular-nums">
              ₹{taxes}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-headline text-headline-md text-light-on-surface">
            Grand Total
          </span>
          <span className="font-headline text-headline-md text-light-primary tabular-nums">
            ₹{grandTotal}
          </span>
        </div>

        {warning && (
          <p className="font-body text-body-sm text-accent-coral">{warning}</p>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={isPlacing}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-forest-hover transition-colors"
        >
          <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="tabular-nums">
            {isPlacing ? 'Placing Order...' : `Confirm Order • ₹${grandTotal}`}
          </span>
        </button>
      </div>
    </section>
  );
}
