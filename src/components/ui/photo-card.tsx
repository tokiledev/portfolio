import * as React from 'react';

import { cn } from '@/lib/utils';

// A picture on a white card with rounded corners and a soft drop shadow,
// like the photo cards in Social Fame's step cards (.tw-photo). The child
// keeps its natural aspect ratio and full width. Takes over from the taped photo.

export function PhotoCard({
  children,
  tilt = 0,
  shift = 0,
  pad = true,
  className,
}: {
  children: React.ReactNode;
  /** Rotation in degrees. */
  tilt?: number;
  /** Sideways nudge in px. */
  shift?: number;
  /** White frame around the media (off for cards that hold their own content). */
  pad?: boolean;
  className?: string;
}) {
  return (
    <figure
      className={cn('relative', className)}
      style={{ transform: `translateX(${shift}px) rotate(${tilt}deg)`, transition: 'transform 0.4s ease' }}
    >
      <div
        className={cn(
          'rounded-3xl bg-white shadow-[0_16px_34px_-12px_rgba(21,18,26,0.28),0_0_0_1px_rgba(21,18,26,0.03)]',
          pad && 'p-2'
        )}
      >
        <div className={cn('overflow-hidden', pad ? 'rounded-2xl' : 'rounded-3xl')}>{children}</div>
      </div>
    </figure>
  );
}
