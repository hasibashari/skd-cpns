import { User } from 'lucide-react';

type AvatarSize = 'sm' | 'md' | 'lg';

interface UserAvatarProps {
  name?: string | null;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'w-8 h-8 text-[13px]',
  md: 'w-9 h-9 text-[14px]',
  lg: 'w-11 h-11 text-[16px]',
};

const ICON_CLASSES: Record<AvatarSize, string> = {
  sm: 'w-4 h-4',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export function UserAvatar({ name, size = 'md', className = '' }: UserAvatarProps) {
  const initial = name?.trim().slice(0, 1).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`rounded-full font-semibold inline-flex items-center justify-center shrink-0 ${SIZE_CLASSES[size]} ${
        initial
          ? 'bg-primary-tint text-on-primary-tint'
          : 'bg-canvas text-on-surface-variant border border-outline'
      } ${className}`}
    >
      {initial || <User className={ICON_CLASSES[size]} />}
    </span>
  );
}
