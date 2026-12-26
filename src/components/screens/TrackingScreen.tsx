import { useEffect, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Home,
  MessageSquare,
  Navigation,
  Phone,
  ShieldCheck,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { TrackedOrder, UserProfile } from '../../types';
import { IMAGES } from '../../data/catalog';
import { SafeImage } from '../SafeImage';

interface TrackingScreenProps {
  order: TrackedOrder;
  user: UserProfile;
  toast: string | null;
  onDismissToast: () => void;
  onShowToast: (msg: string) => void;
  onAdvanceStep: (step: number) => Promise<void>;
  onCancelOrder: () => Promise<void>;
  onBackToCheckout: () => void;
}

const STEPS = [
  {
    title: 'Order Confirmed',
    sub: 'Allergy notes verified',
    time: '10:15 PM',
    icon: CheckCircle2,
  },
  {
    title: 'Preparing Food',
    sub: 'Packed & sealed hot',
    time: '10:21 PM',
    icon: ChefHat,
  },
  {
    title: 'Out for Delivery',
    sub: '1.2 km away',
    time: 'Live',
    icon: Bike,
  },
  {
    title: 'Delivered',
    sub: 'Leave at front door',
    time: '10:48 PM',
    icon: Home,
  },
];

export function TrackingScreen({
  order,
  user,
  toast,
  onDismissToast,
  onShowToast,
  onAdvanceStep,
  onCancelOrder,
  onBackToCheckout,
}: TrackingScreenProps) {
  const [stepIndex, setStepIndex] = useState(order.statusStep);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    setStepIndex(order.statusStep);
  }, [order.statusStep]);

  const currentStep = Math.min(Math.max(stepIndex, 0), 3);
  const statusLabels = ['Confirmed', 'Preparing Food', 'Out for Delivery', 'Delivered'];
  const etaDisplay = currentStep === 3 ? 'Arrived' : `${Math.max(1, order.etaMins - (currentStep - order.statusStep) * 6)} mins`;

  async function handleSelectStep(idx: number) {
    setStepIndex(idx);
    setIsAdvancing(true);
    try {
      await onAdvanceStep(idx);
    } finally {
      setIsAdvancing(false);
    }
  }

  async function handleCancel() {
    setIsCancelling(true);
    try {
      await onCancelOrder();
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <section className="bg-surface-card border border-border-subtle rounded-2xl p-gutter-lg flex flex-col gap-gutter-lg shadow-sm min-w-0">
      {/* Order Header & ETA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-border-subtle pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm flex-wrap">
            <h1 className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              Order {order.id}
            </h1>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-terracotta-tint border border-border-subtle font-label text-label-sm text-accent-terracotta-deep">
              {order.status === 'CANCELLED' ? 'Cancelled' : statusLabels[currentStep]}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {order.restaurantName} • {order.area}, {order.city}
          </p>
        </div>

        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Estimated Arrival
          </span>
          <div className="flex items-center gap-3">
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">
              {etaDisplay}
            </span>
            <button
              type="button"
              onClick={onBackToCheckout}
              className="px-3 py-1 rounded-full bg-surface-card-elevated border border-border-subtle hover:border-border-glow font-label text-label-sm text-light-on-surface transition-colors whitespace-nowrap"
            >
              Order Preview
            </button>
          </div>
        </div>
      </div>

      {/* 4-Step Delivery Progress Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;
          const subtitle =
            idx === 2 && currentStep === 2
              ? `${order.distanceKm.toFixed(1)} km away`
              : step.sub;

          return (
            <button
              key={step.title}
              type="button"
              onClick={() => handleSelectStep(idx)}
              disabled={isAdvancing || order.status === 'CANCELLED'}
              className={`text-left rounded-lg border p-gutter-md flex flex-col gap-gutter-xs transition-colors ${
                isCurrent
                  ? 'bg-terracotta-tint border-accent-terracotta shadow-sm'
                  : isCompleted
                    ? 'bg-sage-tint border-border-glow'
                    : 'bg-surface-card-elevated border-border-subtle hover:border-border-glow'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Icon
                  className={`w-[18px] h-[18px] ${
                    isCurrent
                      ? 'text-accent-terracotta'
                      : isCompleted
                        ? 'text-light-primary'
                        : 'text-light-on-surface-variant'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`font-body text-body-sm tabular-nums ${
                    isCurrent
                      ? 'font-label text-accent-terracotta-deep'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {isCurrent && idx === 2 ? 'Live' : step.time}
                </span>
              </div>
              <span
                className={`font-title text-title-md ${
                  isCurrent ? 'text-accent-terracotta-deep' : 'text-light-on-surface'
                }`}
              >
                {step.title}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live Route Map Card */}
      <div className="relative rounded-xl overflow-hidden border border-border-subtle shadow-sm">
        <SafeImage
          src={IMAGES.deliveryMapChennai}
          alt={`Live delivery route map in ${order.city}`}
          className="w-full h-56 sm:h-64 object-cover"
          fallbackLabel={`Live route in ${order.city}`}
        />

        {/* Floating Top Route Pill */}
        <div className="absolute top-gutter-md left-gutter-md inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-surface-card border border-border-subtle shadow-sm">
          <Navigation className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta/20" />
          <span className="font-label text-label-sm text-light-on-surface tabular-nums">
            {order.city === 'Chennai' ? 'Anna Salai' : order.city} → {order.area} •{' '}
            {currentStep === 3 ? 'Delivered' : `${order.distanceKm.toFixed(1)} km left`}
          </span>
        </div>

        {/* Floating Bottom Pickup / Dropoff Badges */}
        <div className="absolute bottom-gutter-md left-gutter-md right-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-surface-card border border-border-subtle shadow-sm">
            <Utensils className="w-4 h-4 text-light-primary shrink-0" />
            <span className="font-body text-body-sm text-light-on-surface">
              Picked up from {order.restaurantName}
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-surface-card border border-border-glow shadow-sm">
            <Home className="w-4 h-4 text-light-primary shrink-0" />
            <span className="font-body text-body-sm text-light-on-surface">
              Delivering to {user.name}
            </span>
          </div>
        </div>
      </div>

      {/* Courier Partner & Genie Note */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-gutter-md items-center rounded-xl bg-surface-card-elevated border border-border-subtle p-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-card border border-border-subtle text-light-primary shrink-0">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                {order.courierName}
              </h2>
              <span className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-on-surface tabular-nums">
                <Star className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta" />
                {order.courierRating.toFixed(1)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                • {order.courierVehicle}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              {order.courierNote}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isCancelling || order.status === 'CANCELLED'}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-terracotta-tint border border-border-subtle hover:border-accent-coral text-accent-coral font-label text-label-sm transition-colors whitespace-nowrap"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{isCancelling ? 'Cancelling...' : 'Cancel Order'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onShowToast('Sent quick message: "Please ring the doorbell on arrival."')
            }
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-surface-card border border-border-subtle hover:border-border-glow text-light-on-surface font-label text-label-sm transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Message</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onShowToast(`Connecting masked call to ${order.courierName} (Delivery Partner)...`)
            }
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm hover:bg-forest-hover transition-colors whitespace-nowrap"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>Call {order.courierName.split(' ')[0]}</span>
          </button>
        </div>
      </div>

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
