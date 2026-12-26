interface BrandMarkProps {
  size?: 'sm' | 'md';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const box = size === 'sm' ? 'w-11 h-11' : 'w-12 h-12';
  return (
    <div
      className={`${box} rounded-xl bg-sage-tint border border-border-glow flex items-center justify-center shadow-sm shrink-0`}
    >
      <svg
        className="w-7 h-7"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path
          d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"
          stroke="#24543D"
        />
        <line x1="6" y1="17" x2="18" y2="17" stroke="#E47742" />
      </svg>
    </div>
  );
}
