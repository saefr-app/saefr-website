interface IconProps {
  size?: number;
  className?: string;
}

const stroke = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export function ArrowRight({ size = 17, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <path d="M4.5 12h14" />
      <path d="m13 6.5 5.5 5.5-5.5 5.5" />
    </svg>
  );
}

export function ChevronDown({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
    </svg>
  );
}

export function Check({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <path d="m4.5 12.5 4.7 4.7L19.5 6.8" />
    </svg>
  );
}

export function Lock({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <rect x="5" y="10.5" width="14" height="9.6" rx="2.2" />
      <path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7" />
    </svg>
  );
}

export function Images({ size = 24, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <rect x="3.2" y="5.2" width="13.6" height="13.6" rx="2.4" />
      <path d="M7.2 16.8 10.6 12l2.5 3 1.9-2.2 2 4" />
      <circle cx="8.2" cy="9.5" r="1.05" fill="currentColor" stroke="none" />
      <path d="M20 8.4A2.8 2.8 0 0 1 22 11v6.6a3.4 3.4 0 0 1-3.4 3.4H11" opacity=".55" />
    </svg>
  );
}

export function Upload({ size = 24, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <path d="M12 16V4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M4.5 15.5v2.2a2.3 2.3 0 0 0 2.3 2.3h10.4a2.3 2.3 0 0 0 2.3-2.3v-2.2" />
    </svg>
  );
}

export function Trash({ size = 24, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <path d="M4.5 7.5h15" />
      <path d="M9.5 7.5V5.4a1.4 1.4 0 0 1 1.4-1.4h2.2a1.4 1.4 0 0 1 1.4 1.4v2.1" />
      <path d="M6.6 7.5l.8 11a2 2 0 0 0 2 1.9h5.2a2 2 0 0 0 2-1.9l.8-11" />
      <path d="M10.2 11v5.6M13.8 11v5.6" />
    </svg>
  );
}

export function Users({ size = 24, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <circle cx="9" cy="8.4" r="3.1" />
      <path d="M3.6 19.2c.5-3.1 2.7-4.9 5.4-4.9s4.9 1.8 5.4 4.9" />
      <circle cx="16.9" cy="9.6" r="2.3" opacity=".6" />
      <path d="M16 14.4c2.2.1 3.8 1.6 4.3 4" opacity=".6" />
    </svg>
  );
}

export function HardDrive({ size = 24, className }: IconProps) {
  return (
    <svg {...stroke} width={size} height={size} className={className}>
      <rect x="3.2" y="5.2" width="17.6" height="13.6" rx="2.4" />
      <path d="M3.2 13.4h17.6" />
      <circle cx="7.4" cy="15.9" r=".95" fill="currentColor" stroke="none" />
      <circle cx="10.4" cy="15.9" r=".95" fill="currentColor" stroke="none" />
    </svg>
  );
}
