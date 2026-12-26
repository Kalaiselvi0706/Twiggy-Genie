import { FormEvent, useState } from 'react';
import {
  Briefcase,
  Home,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Address, CityName, UserPreferences, UserProfile } from '../../types';
import { getInitials } from '../../data/catalog';

interface ProfileScreenProps {
  user: UserProfile;
  city: CityName;
  addresses: Address[];
  preferences: UserPreferences;
  onUpdateProfile: (next: UserProfile) => Promise<void>;
  onAddAddress: (label: string, street: string, note: string) => void;
  onSetDefaultAddress: (id: string) => void;
  onDeleteAddress: (id: string) => void;
  onSignOut: () => void;
  toast: string | null;
  onDismissToast: () => void;
}

export function ProfileScreen({
  user,
  city,
  addresses,
  preferences,
  onUpdateProfile,
  onAddAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  onSignOut,
  toast,
  onDismissToast,
}: ProfileScreenProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editPhone, setEditPhone] = useState(user.phone);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newStreet, setNewStreet] = useState('');

  const activeFilterCount =
    Number(preferences.vegetarian) +
    Number(preferences.noPeanuts) +
    Number(preferences.vegan) +
    Number(preferences.glutenFree) +
    Number(preferences.spicyLover) +
    1; // budget cap

  function renderAddressIcon(icon: Address['icon']) {
    const cls = 'w-[18px] h-[18px] text-light-primary shrink-0';
    if (icon === 'work') return <Briefcase className={cls} />;
    if (icon === 'family') return <Users className={cls} />;
    if (icon === 'pin') return <MapPin className={cls} />;
    return <Home className={cls} />;
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await onUpdateProfile({
        ...user,
        name: editName.trim() || user.name,
        email: editEmail.trim() || user.email,
        phone: editPhone.trim() || user.phone,
      });
      setEditingProfile(false);
    } finally {
      setIsSavingProfile(false);
    }
  }

  function handleCreateAddress(e: FormEvent) {
    e.preventDefault();
    if (!newLabel.trim() || !newStreet.trim()) return;
    onAddAddress(
      newLabel.trim(),
      newStreet.trim(),
      newNote.trim() || 'Leave at door'
    );
    setNewLabel('');
    setNewNote('');
    setNewStreet('');
    setShowAddForm(false);
  }

  return (
    <section className="bg-surface-card border border-border-subtle rounded-2xl p-gutter-lg flex flex-col gap-gutter-lg shadow-sm min-w-0">
      {/* Profile Identity Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg border-b border-border-subtle pb-gutter-lg">
        <div className="flex items-center gap-gutter-lg min-w-0">
          <div className="w-16 h-16 rounded-full bg-light-primary border border-border-glow flex items-center justify-center shadow-sm shrink-0">
            <span className="font-headline text-headline-lg text-light-on-primary">
              {getInitials(user.name)}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                {user.name}
              </h1>
              <span className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-sage-tint border border-border-glow font-label text-label-sm text-light-primary">
                <Sparkles className="w-3.5 h-3.5 text-accent-terracotta" aria-hidden="true" />
                <span>{user.tier}</span>
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant truncate">
              {user.email} • {user.phone}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditName(user.name);
              setEditEmail(user.email);
              setEditPhone(user.phone);
              setEditingProfile((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-surface-card-elevated border border-border-subtle hover:border-border-glow text-light-on-surface font-label text-label-sm transition-colors whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-terracotta-tint border border-border-subtle hover:border-accent-coral text-accent-coral font-label text-label-sm transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Inline Edit Profile Form */}
      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl bg-surface-card-elevated border border-border-glow p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Full Name
            </span>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="rounded-md bg-surface-card border border-border-subtle px-gutter-md py-2 font-body text-body-md text-light-on-surface outline-none focus:border-light-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Email Address
            </span>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              required
              className="rounded-md bg-surface-card border border-border-subtle px-gutter-md py-2 font-body text-body-md text-light-on-surface outline-none focus:border-light-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Phone Number
            </span>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              required
              className="rounded-md bg-surface-card border border-border-subtle px-gutter-md py-2 font-body text-body-md text-light-on-surface outline-none focus:border-light-primary"
            />
          </label>
          <div className="sm:col-span-3 flex justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="px-gutter-md py-1.5 rounded-full bg-surface-card border border-border-subtle font-label text-label-sm text-light-on-surface-variant"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingProfile}
              className="px-gutter-lg py-1.5 rounded-full bg-light-primary text-light-on-primary hover:bg-forest-hover font-label text-label-sm transition-colors"
            >
              {isSavingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}

      {/* Saved Delivery Addresses */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Saved Delivery Addresses
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Select your default drop-off location for faster AI ordering.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm hover:bg-forest-hover transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add New Address</span>
          </button>
        </div>

        {/* Inline Add Address Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateAddress}
            className="rounded-xl bg-surface-card-elevated border border-border-glow p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
          >
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Label
              </span>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Gym, Studio"
                required
                className="rounded-md bg-surface-card border border-border-subtle px-gutter-md py-2 font-body text-body-md text-light-on-surface placeholder-light-on-surface-variant outline-none focus:border-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Delivery Note
              </span>
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="e.g. Leave at reception"
                className="rounded-md bg-surface-card border border-border-subtle px-gutter-md py-2 font-body text-body-md text-light-on-surface placeholder-light-on-surface-variant outline-none focus:border-light-primary"
              />
            </label>
            <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Street Address
              </span>
              <input
                type="text"
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                placeholder={`Flat / Street / Area, ${city}`}
                required
                className="rounded-md bg-surface-card border border-border-subtle px-gutter-md py-2 font-body text-body-md text-light-on-surface placeholder-light-on-surface-variant outline-none focus:border-light-primary"
              />
            </label>
            <div className="sm:col-span-2 flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-gutter-md py-1.5 rounded-full bg-surface-card border border-border-subtle font-label text-label-sm text-light-on-surface-variant"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-1.5 rounded-full bg-light-primary text-light-on-primary hover:bg-forest-hover font-label text-label-sm transition-colors"
              >
                Save Address
              </button>
            </div>
          </form>
        )}

        {/* Address Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
          {addresses.map((addr) => (
            <article
              key={addr.id}
              className={`h-full rounded-xl bg-surface-card-elevated border p-gutter-md flex flex-col justify-between gap-gutter-md transition-colors ${
                addr.isDefault
                  ? 'border-light-primary shadow-sm'
                  : 'border-border-subtle hover:border-border-glow'
              }`}
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    {renderAddressIcon(addr.icon)}
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {addr.label}
                    </h3>
                  </div>
                  {addr.isDefault && (
                    <span className="px-gutter-sm py-0.5 rounded-full bg-sage-tint border border-border-glow font-label text-label-sm text-light-primary">
                      Default
                    </span>
                  )}
                </div>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  {addr.street}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Note: {addr.note}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-border-subtle pt-gutter-sm">
                <button
                  type="button"
                  disabled={addr.isDefault}
                  onClick={() => onSetDefaultAddress(addr.id)}
                  className={`font-label text-label-sm transition-colors ${
                    addr.isDefault
                      ? 'text-light-primary cursor-default'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {addr.isDefault ? 'Active Default' : 'Set as Default'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteAddress(addr.id)}
                  aria-label={`Delete ${addr.label} address`}
                  className="text-light-on-surface-variant hover:text-accent-coral transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}

          {/* AI Safety Guardrails Card */}
          <article className="h-full rounded-xl bg-sage-tint border border-border-glow p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <ShieldCheck className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-light-on-surface">
                  AI Safety Guardrails
                </h3>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Twiggy Genie automatically applies your active dietary preferences
                {preferences.noPeanuts ? ' (blocking peanut ingredients)' : ''}
                {preferences.vegetarian ? ' and vegetarian filter' : ''} across all {city} orders.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-border-glow pt-gutter-sm">
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {activeFilterCount} Active Filters
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                Cap: ₹{preferences.budgetCap}
              </span>
            </div>
          </article>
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
