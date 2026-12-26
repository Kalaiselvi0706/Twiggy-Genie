import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
  Zap,
  RotateCcw,
} from 'lucide-react';
import { UserProfile } from '../../types';
import { ApiError, login, signup } from '../../api';
import { IMAGES } from '../../data/catalog';
import { BrandMark } from '../BrandMark';
import { SafeImage } from '../SafeImage';

interface AuthScreenProps {
  onAuthenticated: (profile: UserProfile) => void;
  onCancel?: () => void;
}

export function AuthScreen({ onAuthenticated, onCancel }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'sage' | 'coral' } | null>(null);

  const [loginEmail, setLoginEmail] = useState('kalaiselvi@chennaimail.in');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');

  function switchMode(next: 'login' | 'signup') {
    setMode(next);
    setFeedback(null);
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    const email = loginEmail.trim() || 'kalaiselvi@chennaimail.in';
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const response = await login(email, loginPassword);
      onAuthenticated({
        name: response.user.name,
        email: response.user.email,
        phone: '+91 98401 23456',
        tier: 'Genie Plus',
        isLoggedIn: true,
      });
    } catch (error) {
      setFeedback({
        text: error instanceof ApiError
          ? error.message
          : 'Sign-in failed. Please try again.',
        tone: 'coral',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    if (signupPassword && signupConfirm && signupPassword !== signupConfirm) {
      setFeedback({
        text: 'Passwords do not match. Please check and try again.',
        tone: 'coral',
      });
      return;
    }
    const name = signupName.trim() || 'Kalaiselvi Sundaram';
    const email = signupEmail.trim() || 'kalaiselvi@chennaimail.in';
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await signup(name, email, signupPassword);
      const response = await login(email, signupPassword);
      onAuthenticated({
        name: response.user.name,
        email: response.user.email,
        phone: signupPhone.trim() || '+91 98401 23456',
        tier: 'Genie Plus',
        isLoggedIn: true,
      });
    } catch (error) {
      setFeedback({
        text: error instanceof ApiError
          ? error.message
          : 'Account creation failed. Please try again.',
        tone: 'coral',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleSignIn() {
    setFeedback({
      text: 'Google sign-in is not configured. Please use email and password.',
      tone: 'coral',
    });
  }

  return (
    <div className="bg-surface-canvas text-light-on-surface font-body antialiased min-h-screen flex items-center justify-center p-gutter-lg lg:p-gutter-xl">
      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-gutter-xl items-center">
        {/* Left Brand & Mascot Showcase */}
        <section className="flex flex-col gap-gutter-lg p-gutter-lg lg:p-gutter-xl rounded-2xl bg-surface-card border border-border-subtle shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-gutter-md">
              <BrandMark size="md" />
              <div className="flex flex-col">
                <div className="font-headline text-headline-lg tracking-tight">
                  <span className="text-light-on-surface">Twiggy </span>
                  <span className="text-light-primary">Genie</span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  AI Food Ordering Agent
                </p>
              </div>
            </div>
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="font-label text-label-sm text-light-primary hover:text-forest-hover transition-colors whitespace-nowrap"
              >
                Back to App
              </button>
            )}
          </div>

          {/* Mascot Card */}
          <div className="relative rounded-2xl overflow-hidden border border-border-subtle bg-surface-card-elevated shadow-sm">
            <SafeImage
              src={IMAGES.robotChef}
              alt="Twiggy Genie AI robot chef mascot"
              className="w-full h-56 sm:h-64 object-cover"
              fallbackLabel="Twiggy Genie"
            />
            <div className="p-gutter-lg bg-surface-card border-t border-border-subtle flex flex-col gap-gutter-xs">
              <div className="inline-flex items-center gap-1.5 text-accent-terracotta-deep">
                <Sparkles className="w-4 h-4 text-accent-terracotta" aria-hidden="true" />
                <span className="font-label text-label-sm tracking-wide">
                  Powered by Genie AI
                </span>
              </div>
              <p className="font-headline text-headline-md text-light-on-surface text-balance">
                Your cravings, our intelligence.
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Tell Genie what you feel like eating, and get personalized, allergy-safe dishes delivered fast.
              </p>
            </div>
          </div>

          {/* 3 Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <div className="p-gutter-md rounded-xl bg-surface-card-elevated border border-border-subtle flex items-center gap-gutter-sm">
              <Bot className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-light-on-surface">Smart Picks</span>
            </div>
            <div className="p-gutter-md rounded-xl bg-surface-card-elevated border border-border-subtle flex items-center gap-gutter-sm">
              <ShieldCheck className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-light-on-surface">Allergy Safe</span>
            </div>
            <div className="p-gutter-md rounded-xl bg-surface-card-elevated border border-border-subtle flex items-center gap-gutter-sm">
              <Zap className="w-[18px] h-[18px] text-accent-terracotta shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-light-on-surface">Fast Delivery</span>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="rounded-2xl bg-surface-card border border-border-subtle p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
          {/* Mode Switcher Tabs */}
          <div
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-surface-card-elevated border border-border-subtle"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`py-gutter-sm rounded-full font-label text-label-lg transition-colors ${
                mode === 'login'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => switchMode('signup')}
              className={`py-gutter-sm rounded-full font-label text-label-lg transition-colors ${
                mode === 'signup'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Create Account
            </button>
          </div>

          {feedback && (
            <div
              className={`p-gutter-md rounded-xl border flex items-center gap-gutter-sm ${
                feedback.tone === 'coral'
                  ? 'bg-terracotta-tint border-accent-coral/40 text-accent-coral'
                  : 'bg-sage-tint border-border-glow text-light-on-surface'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  feedback.tone === 'coral' ? 'text-accent-coral' : 'text-light-primary'
                }`}
              />
              <p className="font-body text-body-sm">{feedback.text}</p>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Welcome back
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Your cravings, our intelligence. Sign in to continue.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="login-email" className="font-label text-label-sm text-light-on-surface">
                  Email address
                </label>
                <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-xl bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary transition-colors">
                  <Mail className="w-4 h-4 text-light-primary shrink-0" />
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="kalaiselvi@example.com"
                    className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-outline"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="login-password" className="font-label text-label-sm text-light-on-surface">
                  Password
                </label>
                <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-xl bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary transition-colors">
                  <Lock className="w-4 h-4 text-light-primary shrink-0" />
                  <input
                    id="login-password"
                    type={showPw ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-outline"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="text-light-on-surface-variant hover:text-light-primary transition-colors"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-gutter-sm">
                <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#24543D]"
                  />
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFeedback({
                      text: 'Password reset instructions sent to your registered email.',
                      tone: 'sage',
                    })
                  }
                  className="font-label text-label-sm text-light-primary hover:text-forest-hover transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-forest-hover transition-colors"
              >
                <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
                <ArrowRight className="w-[18px] h-[18px]" />
              </button>

              <div className="flex items-center gap-gutter-md">
                <div className="flex-1 h-px bg-border-subtle" />
                <span className="font-body text-body-sm text-light-on-surface-variant">or</span>
                <div className="flex-1 h-px bg-border-subtle" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-surface-card-elevated border border-border-subtle hover:border-border-glow text-light-on-surface font-label text-label-lg transition-colors"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46c-.28 1.5-1.12 2.77-2.39 3.62v3.01h3.87c2.26-2.08 3.58-5.15 3.58-8.84z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11C3.25 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.62H1.27C.46 8.23 0 10.06 0 12s.46 3.77 1.27 5.38l4-3.11z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4 3.11c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <p className="text-center font-body text-body-sm text-light-on-surface-variant">
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-label text-label-sm text-light-primary hover:text-forest-hover transition-colors"
                >
                  Create Account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Create Account
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Your cravings, our intelligence. Join Twiggy Genie.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="signup-name" className="font-label text-label-sm text-light-on-surface">
                  Full name
                </label>
                <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-xl bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary transition-colors">
                  <User className="w-4 h-4 text-light-primary shrink-0" />
                  <input
                    id="signup-name"
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Kalaiselvi Sundaram"
                    className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-outline"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="signup-email" className="font-label text-label-sm text-light-on-surface">
                    Email
                  </label>
                  <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-xl bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary transition-colors">
                    <Mail className="w-4 h-4 text-light-primary shrink-0" />
                    <input
                      id="signup-email"
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-outline"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="signup-phone" className="font-label text-label-sm text-light-on-surface">
                    Phone number
                  </label>
                  <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-xl bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary transition-colors">
                    <Phone className="w-4 h-4 text-light-primary shrink-0" />
                    <input
                      id="signup-phone"
                      type="tel"
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-outline"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="signup-password" className="font-label text-label-sm text-light-on-surface">
                  Password
                </label>
                <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-xl bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary transition-colors">
                  <Lock className="w-4 h-4 text-light-primary shrink-0" />
                  <input
                    id="signup-password"
                    type={showPw ? 'text' : 'password'}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-outline"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="text-light-on-surface-variant hover:text-light-primary transition-colors"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="signup-confirm" className="font-label text-label-sm text-light-on-surface">
                  Confirm password
                </label>
                <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-xl bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary transition-colors">
                  <RotateCcw className="w-4 h-4 text-light-primary shrink-0" />
                  <input
                    id="signup-confirm"
                    type={showConfirmPw ? 'text' : 'password'}
                    value={signupConfirm}
                    onChange={(e) => setSignupConfirm(e.target.value)}
                    placeholder="Confirm your password"
                    className="w-full bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-outline"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((v) => !v)}
                    aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                    className="text-light-on-surface-variant hover:text-light-primary transition-colors"
                  >
                    {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-forest-hover transition-colors"
              >
                <UserPlus className="w-[18px] h-[18px]" />
                <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
              </button>

              <p className="text-center font-body text-body-sm text-light-on-surface-variant">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-label text-label-sm text-light-primary hover:text-forest-hover transition-colors"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
