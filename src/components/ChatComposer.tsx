import { FormEvent, useRef, useState } from 'react';
import { Mic, MicOff, Send, Sparkles } from 'lucide-react';

interface ChatComposerProps {
  placeholder: string;
  onSubmit: (text: string) => void;
  disabled?: boolean;
  onToast?: (msg: string) => void;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function ChatComposer({
  placeholder,
  onSubmit,
  disabled = false,
  onToast,
}: ChatComposerProps) {
  const [value, setValue] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    setValue('');
    onSubmit(trimmed);
  }

  function handleVoice() {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      onToast?.('Voice input is not supported in this browser — try typing your craving.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;
    setListening(true);

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setValue(transcript);
        onToast?.(`Heard: "${transcript}"`);
      }
      setListening(false);
    };
    rec.onerror = () => {
      setListening(false);
      onToast?.('Could not capture voice input. Please try again.');
    };
    rec.onend = () => {
      setListening(false);
    };

    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="flex items-center gap-gutter-md rounded-full bg-surface-card-elevated border border-border-subtle focus-within:border-light-primary px-gutter-md py-gutter-sm shadow-sm transition-colors"
    >
      <span
        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-terracotta-tint text-accent-terracotta shrink-0"
        aria-hidden="true"
      >
        <Sparkles className="w-[18px] h-[18px]" />
      </span>
      <label htmlFor="genie-chat-input" className="sr-only">
        {placeholder}
      </label>
      <input
        id="genie-chat-input"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={listening ? 'Listening...' : placeholder}
        disabled={disabled}
        className="flex-1 min-w-0 bg-transparent border-none outline-none font-body text-body-md text-light-on-surface placeholder-light-on-surface-variant disabled:opacity-60"
      />
      <button
        type="button"
        onClick={handleVoice}
        aria-label={listening ? 'Stop voice input' : 'Voice input'}
        className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors ${
          listening
            ? 'bg-terracotta-tint text-accent-terracotta-deep'
            : 'text-light-on-surface-variant hover:text-light-primary'
        }`}
      >
        {listening ? <MicOff className="w-[18px] h-[18px]" /> : <Mic className="w-[18px] h-[18px]" />}
      </button>
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Send message"
        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-forest-hover disabled:opacity-50 transition-colors shrink-0"
      >
        <Send className="w-[18px] h-[18px]" />
      </button>
    </form>
  );
}
