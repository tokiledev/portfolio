import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';

import { cn } from '@/lib/utils';

// A macOS browser window (no laptop around it): toolbar with the traffic
// lights and a centred address pill, then whatever sits inside. Used by the
// Work slider and the case-study pages.

/** The address shown in the window: the live host, or the case study's own path. */
export function hostOf(p: { id: string; url?: string }) {
  return p.url ? new URL(p.url).hostname.replace(/^www\./, '') : `tokiledev.github.io/portfolio/projects/${p.id}`;
}

export function MacWindow({
  host,
  children,
  className,
  bodyClassName,
  small,
}: {
  host: string;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** A slimmer toolbar for small windows (grids, cards). */
  small?: boolean;
}) {
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-[14px] bg-white shadow-[0_30px_70px_-28px_rgba(21,18,26,0.45),0_0_0_1px_rgba(21,18,26,0.08)]',
        className,
      )}
    >
      <div
        className={cn(
          'relative flex items-center border-b border-[#e4e2e8] bg-[linear-gradient(#f7f6f9,#eeedf1)]',
          small ? 'h-8 px-3' : 'h-9 px-3.5 md:h-11 md:px-4',
        )}
      >
        <span aria-hidden='true' className={cn('flex shrink-0', small ? 'gap-1.5' : 'gap-2')}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <i
              key={c}
              className={cn('rounded-full shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]', small ? 'size-2.5' : 'size-3')}
              style={{ background: c }}
            />
          ))}
        </span>
        <span
          className={cn(
            'absolute left-1/2 flex w-[min(56%,420px)] -translate-x-1/2 items-center justify-center gap-1.5 rounded-md bg-white/80 px-3 text-g600 shadow-[0_0_0_1px_#e4e2e8]',
            small ? 'h-5 text-[10px]' : 'h-6 text-[11px] md:h-7 md:text-xs',
          )}
        >
          <Lock className='size-3 shrink-0 text-g500' />
          <AnimatePresence mode='wait' initial={false}>
            <motion.span
              key={host}
              className='truncate'
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              {host}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      <div className={cn('relative overflow-hidden bg-g50', bodyClassName)}>{children}</div>
    </div>
  );
}
