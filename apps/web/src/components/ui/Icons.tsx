import { IconArrowRight, IconChevronDown, IconExternalLink } from '@tabler/icons-react';

interface IconProps {
  size?: number;
  className?: string;
}

const stroke = 1.7;

export function ExternalLink({ size = 14, className }: IconProps) {
  return (
    <IconExternalLink size={size} stroke={stroke} className={className} aria-hidden="true" />
  );
}

export function ArrowRight({ size = 17, className }: IconProps) {
  return <IconArrowRight size={size} stroke={stroke} className={className} aria-hidden="true" />;
}

export function ChevronDown({ size = 18, className }: IconProps) {
  return <IconChevronDown size={size} stroke={stroke} className={className} aria-hidden="true" />;
}
