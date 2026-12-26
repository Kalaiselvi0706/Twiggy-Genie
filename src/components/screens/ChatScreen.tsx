import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { ChatMessage, Dish, UserPreferences } from '../../types';
import { IMAGES } from '../../data/catalog';
import { SafeImage } from '../SafeImage';
import { ChatComposer } from '../ChatComposer';

interface ChatScreenProps {
  messages: ChatMessage[];
  preferences: UserPreferences;
  isSending: boolean;
  onSendMessage: (text: string) => void;
  onResetChat: () => void;
  onAddToCart: (dish: Dish) => void;
  onShowToast: (msg: string) => void;
}

export function ChatScreen({
  messages,
  preferences,
  isSending,
  onSendMessage,
  onResetChat,
  onAddToCart,
  onShowToast,
}: ChatScreenProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isSending]);

  const activeGuardrailParts: string[] = [];
  if (preferences.vegetarian) activeGuardrailParts.push('Vegetarian');
  if (preferences.noPeanuts) activeGuardrailParts.push('Peanut-Free');
  if (preferences.vegan) activeGuardrailParts.push('Vegan');
  if (preferences.glutenFree) activeGuardrailParts.push('Gluten-Free');
  const guardrailLabel = activeGuardrailParts.length
    ? `${activeGuardrailParts.join(' & ')} Guardrail`
    : `Budget ≤ ₹${preferences.budgetCap} Guardrail`;

  return (
    <section className="bg-surface-card border border-border-subtle rounded-2xl p-gutter-lg flex flex-col gap-gutter-md shadow-sm min-w-0">
      {/* Active Chat Header */}
      <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <SafeImage
            src={IMAGES.robotChef}
            alt="Twiggy Genie avatar"
            className="w-10 h-10 rounded-full object-cover border border-border-glow shadow-sm shrink-0"
            fallbackLabel="TG"
          />
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Twiggy Genie
            </h1>
            <div className="flex items-center gap-1.5 text-light-primary">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm truncate">
                Active • {guardrailLabel}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetChat}
          className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-surface-card-elevated border border-border-subtle hover:border-border-glow text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Topic</span>
        </button>
      </div>

      {/* Conversation Thread */}
      <div className="flex flex-col gap-gutter-md min-h-[340px] max-h-[600px] overflow-y-auto pr-1">
        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-lg rounded-2xl rounded-br-sm bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm shadow-sm">
                  <p className="font-body text-body-md text-light-on-primary text-pretty">
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          }

          if (msg.role === 'error') {
            return (
              <div key={msg.id} className="flex items-start gap-gutter-md">
                <div className="w-8 h-8 rounded-full bg-terracotta-tint border border-accent-coral/40 flex items-center justify-center shrink-0 mt-1 text-accent-coral">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-terracotta-tint border border-accent-coral/30 px-gutter-lg py-gutter-sm">
                  <p className="font-body text-body-md text-accent-coral">{msg.text}</p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-start gap-gutter-md">
              <SafeImage
                src={IMAGES.robotChef}
                alt="Twiggy Genie"
                className="w-8 h-8 rounded-full object-cover border border-border-subtle shrink-0 mt-1"
                fallbackLabel="TG"
              />
              <div className="flex-1 flex flex-col gap-gutter-md min-w-0">
                <div className="rounded-2xl rounded-tl-sm bg-surface-card-elevated border border-border-subtle px-gutter-lg py-gutter-sm">
                  <p className="font-body text-body-md text-light-on-surface text-pretty">
                    {msg.highlight && msg.text.includes(msg.highlight) ? (
                      <>
                        {msg.text.split(msg.highlight)[0]}
                        <span className="text-light-primary font-semibold">
                          {msg.highlight}
                        </span>
                        {msg.text.split(msg.highlight).slice(1).join(msg.highlight)}
                      </>
                    ) : (
                      msg.text
                    )}
                  </p>
                </div>

                {/* Dish Recommendation Cards */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
                    {msg.recommendations.map((dish) => (
                      <article
                        key={dish.id}
                        className="h-full rounded-lg bg-surface-card border border-border-subtle hover:border-border-glow shadow-sm transition-colors overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <SafeImage
                            src={dish.image}
                            alt={dish.name}
                            className="w-full h-24 object-cover"
                            fallbackLabel={dish.name}
                          />
                          <div className="p-gutter-sm flex flex-col gap-gutter-xs">
                            <div className="flex items-start justify-between gap-gutter-xs">
                              <h2 className="font-title text-title-md text-light-on-surface leading-snug">
                                {dish.name}
                              </h2>
                              <span className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-on-surface shrink-0 tabular-nums">
                                <Star className="w-3.5 h-3.5 text-accent-terracotta fill-accent-terracotta" />
                                {dish.rating.toFixed(1)}
                              </span>
                            </div>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              {dish.restaurantName} • {dish.etaMin} min
                            </p>
                            <div className="flex items-center justify-between pt-gutter-xs gap-1">
                              <span className="font-label text-label-lg text-light-primary tabular-nums">
                                ₹{dish.price}
                              </span>
                              <span
                                className={`inline-flex items-center px-gutter-sm py-0.5 rounded-full border font-label text-[11px] whitespace-nowrap ${
                                  dish.badgeTone === 'terracotta'
                                    ? 'bg-terracotta-tint border-border-subtle text-accent-terracotta-deep'
                                    : 'bg-sage-tint border-border-glow text-light-primary'
                                }`}
                              >
                                {dish.badge}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="px-gutter-sm pb-gutter-sm">
                          <button
                            type="button"
                            onClick={() => onAddToCart(dish)}
                            className="w-full inline-flex items-center justify-center gap-1 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-forest-hover transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add to Cart</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* Follow-up Chips */}
                {msg.followUps && msg.followUps.length > 0 && (
                  <div className="flex flex-wrap gap-gutter-sm">
                    {msg.followUps.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={isSending}
                        onClick={() => onSendMessage(chip)}
                        className="px-gutter-md py-gutter-xs rounded-full bg-surface-card-elevated border border-border-subtle hover:border-border-glow font-label text-label-sm text-light-on-surface transition-colors disabled:opacity-50"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start gap-gutter-md">
            <SafeImage
              src={IMAGES.robotChef}
              alt="Twiggy Genie thinking"
              className="w-8 h-8 rounded-full object-cover border border-border-subtle shrink-0 mt-1"
              fallbackLabel="TG"
            />
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm bg-surface-card-elevated border border-border-subtle px-gutter-lg py-gutter-sm text-light-on-surface-variant font-body text-body-md">
              <Loader2 className="w-4 h-4 animate-spin text-light-primary" />
              <span>Finding safe, tasty matches for you...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom Chat Composer */}
      <ChatComposer
        placeholder="Ask for spice level, drinks, or another dish..."
        onSubmit={onSendMessage}
        disabled={isSending}
        onToast={onShowToast}
      />
    </section>
  );
}
