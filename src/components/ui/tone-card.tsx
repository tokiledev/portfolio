import * as React from 'react';

import { cn } from '@/lib/utils';
import { TONE_BG, type Tone } from '@/components/ui/sf';

// A pastel card from Social Fame's FAQ deck: flat colour, 24px corners, no
// shadow, set a little crooked (they use ±1.5deg). Takes over from the post-it.

export function ToneCard({
  children,
  tone = 'pu',
  tilt = 0,
  shift = 0,
  className,
  padClassName = 'px-6 pt-6 pb-7 md:px-7',
}: {
  children: React.ReactNode;
  tone?: Tone;
  /** Rotation in degrees. */
  tilt?: number;
  /** Sideways nudge in px. */
  shift?: number;
  className?: string;
  /** Padding inside the card. */
  padClassName?: string;
}) {
  return (
    <div
      className={cn('relative transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:rotate-0', className)}
      style={{ transform: `translateX(${shift}px) rotate(${tilt}deg)` }}
    >
      <div className={cn('rounded-3xl', padClassName)} style={{ background: TONE_BG[tone] }}>
        {children}
      </div>
    </div>
  );
}
