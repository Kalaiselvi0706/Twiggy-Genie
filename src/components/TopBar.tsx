import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  MapPin,
  Package,
  User as UserIcon,
} from 'lucide-react';
import { AppView, CityName, NotificationItem, OrdersSubView, UserProfile } from '../types';
import { CITIES, getInitials } from '../data/catalog';

interface TopBarProps {
  city: CityName;
  onCityChange: (city: CityName) => void;
  user: UserProfile;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNavigate: (view: AppView, ordersSubView?: OrdersSubView) => void;
  onSignOut: () => void;
}

export function TopBar({
  city,
  onCityChange,
  user,
  notifications,
  onMarkAllRead,
  onNavigate,
  onSignOut,
}: TopBarProps) {
  const [cityOpen, setCityOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setCityOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header
      ref={wrapperRef}
      className="flex items-center justify-between gap-4 px-gutter-lg lg:px-gutter-xl py-gutter-md"
    >
      {/* Location Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setCityOpen((v) => !v);
            setNotifOpen(false);
            setProfileOpen(false);
          }}
          aria-expanded={cityOpen}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-surface-card border border-border-subtle hover:border-border-glow text-light-on-surface shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          <MapPin
            className="w-4 h-4 text-accent-terracotta fill-accent-terracotta/20 shrink-0"
            aria-hidden="true"
          />
          <span className="font-label text-label-lg">{city}</span>
          <ChevronDown className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
        </button>

        {cityOpen && (
          <div className="absolute left-0 mt-gutter-xs w-44 rounded-lg bg-surface-card border border-border-subtle shadow-md py-gutter-xs z-40">
            {CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  onCityChange(c);
                  setCityOpen(false);
                }}
                className={`w-full text-left px-gutter-md py-gutter-sm font-body text-body-md transition-colors hover:bg-surface-card-elevated ${
                  c === city
                    ? 'text-light-primary font-semibold bg-sage-tint/50'
                    : 'text-light-on-surface'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Utility Controls */}
      <div className="flex items-center gap-gutter-md shrink-0">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setCityOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-card border border-border-subtle text-light-on-surface hover:border-border-glow hover:text-light-primary shadow-sm transition-colors duration-150"
          >
            <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-accent-terracotta text-white font-label text-[10px] leading-4 text-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-gutter-xs w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-surface-card border border-border-subtle shadow-lg p-gutter-md z-40">
              <div className="flex items-center justify-between pb-gutter-sm border-b border-border-subtle">
                <span className="font-headline text-title-md text-light-on-surface">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="font-label text-label-sm text-light-primary hover:text-forest-hover transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="flex flex-col divide-y divide-border-subtle mt-1 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`py-gutter-sm flex flex-col gap-0.5 ${
                      !n.read ? 'opacity-100' : 'opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-label text-label-sm ${
                          n.tone === 'terracotta'
                            ? 'text-accent-terracotta-deep'
                            : 'text-light-primary'
                        }`}
                      >
                        {n.title}
                      </span>
                      <span className="font-body text-[11px] text-light-on-surface-variant shrink-0 tabular-nums">
                        {n.time}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {n.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setCityOpen(false);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            className="inline-flex items-center gap-gutter-sm pl-gutter-xs pr-gutter-md py-gutter-xs rounded-full bg-surface-card border border-border-subtle hover:border-border-glow text-light-on-surface shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm shrink-0">
              {getInitials(user.name)}
            </span>
            <span className="font-label text-label-lg max-w-[120px] truncate hidden sm:inline">
              {user.name}
            </span>
            <ChevronDown className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-gutter-xs w-56 rounded-xl bg-surface-card border border-border-subtle shadow-lg py-gutter-xs z-40">
              <div className="px-gutter-md py-gutter-sm border-b border-border-subtle">
                <p className="font-title text-title-md text-light-on-surface truncate">
                  {user.name}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('profile');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-left font-body text-body-md text-light-on-surface hover:bg-surface-card-elevated transition-colors"
              >
                <UserIcon className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span>Profile &amp; Addresses</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('orders', 'tracking');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-left font-body text-body-md text-light-on-surface hover:bg-surface-card-elevated transition-colors"
              >
                <Package className="w-4 h-4 text-accent-terracotta" aria-hidden="true" />
                <span>Live Order Tracking</span>
              </button>
              <div className="my-1 border-t border-border-subtle" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-left font-body text-body-md text-accent-coral hover:bg-terracotta-tint/50 transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out / Switch Account</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
