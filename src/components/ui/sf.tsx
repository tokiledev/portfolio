import * as React from 'react';
import { motion } from 'framer-motion';
import { Link, type LinkProps } from 'react-router-dom';
import { ArrowLeft, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

// Social Fame building blocks (newsocialfame/site.css, tw.css, tw.js):
// pill buttons with the letter hop, the grey nav pill used for "back" links,
// the spinning-ring card badge, and the word-mask heading reveal.

/** The five pastel card tones from the FAQ deck. */
export type Tone = 'pu' | 'am' | 'sk' | 'gr' | 'pn';
export const TONE_BG: Record<Tone, string> = {
  pu: '#efe3fb',
  am: '#f3e9dd',
  sk: '#d9f3fa',
  gr: '#ddf5e3',
  pn: '#fbe3f7',
};
export const TONES: Tone[] = ['pu', 'pn', 'sk', 'gr', 'am'];

/** A button label split into letters, so they can hop in a wave on hover. */
export function BtnText({ text }: { text: string }) {
  return (
    <span className='btn-label' aria-label={text}>
      {[...text].map((c, i) => (
        <span key={i} aria-hidden='true' className='btn-char' style={{ '--i': i } as React.CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  );
}

type Variant = 'brand' | 'dark' | 'muted' | 'white';
type Size = 'lg' | 'md' | 'sm';

const VARIANTS: Record<Variant, string> = {
  brand: 'bg-brand text-white shadow-[0_8px_22px_-6px_rgba(255,66,42,0.55),inset_0_-2px_0_rgba(0,0,0,0.08)]',
  dark: 'bg-ink text-white shadow-[0_8px_20px_rgba(124,92,224,0.28)]',
  muted: 'bg-g100 text-ink',
  white: 'bg-white text-ink shadow-[0_1px_2px_rgba(21,18,26,0.06),0_8px_20px_-10px_rgba(21,18,26,0.25)]',
};
const SIZES: Record<Size, string> = {
  lg: 'h-[63px] px-11 text-lg',
  md: 'h-14 px-8 text-[17px]',
  sm: 'h-11 px-5 text-[15px]',
};

/** Classes and data attribute for a Social Fame pill button (spread onto a link or button). */
export function sfButton(variant: Variant = 'brand', size: Size = 'md', className?: string) {
  return {
    'data-btn': variant === 'white' ? 'muted' : variant,
    className: cn(
      'inline-flex max-w-full items-center justify-center gap-2.5 rounded-full font-medium tracking-[-0.01em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&_svg]:size-[1.1em] [&_svg]:shrink-0',
      VARIANTS[variant],
      SIZES[size],
      className,
    ),
  };
}

/** The grey nav pill (twicsy header style) that takes you back a level. */
export function BackPill({ children, className, ...props }: LinkProps & { children: React.ReactNode }) {
  return (
    <Link
      {...props}
      className={cn(
        'group flex items-center gap-2 rounded-full bg-g100 py-2.5 pr-4 pl-3 text-sm font-medium text-g700 shadow-[inset_0_0_12px_#ffffffb3,inset_0_1px_0_#fff,0_1px_2px_#3a1b4712] transition-[color,background-color,scale] duration-150 hover:bg-g200 hover:text-ink active:scale-95',
        className,
      )}
    >
      <ArrowLeft className='h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-x-0.5' />
      {children}
    </Link>
  );
}

/** The FAQ card badge: uppercase label in a white pill, ringed by a spinning gradient. */
export function Badge({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('sf-badge', tone, className)}>
      <span>{children}</span>
    </span>
  );
}

const EXPO = [0.16, 1, 0.3, 1] as const;

/** The small label pill above a section title (.hw-eye): white gradient pill,
 *  an icon in a grey circle that pops when hovered. */
export function Eyebrow({ icon: Icon, children, dark }: { icon: LucideIcon; children: React.ReactNode; dark?: boolean }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false }}
      transition={{ duration: 0.9, ease: EXPO }}
      className={cn(
        'group m-0 inline-flex h-[30px] items-center gap-2.5 rounded-full pr-3 pl-0.5 text-[13px] leading-[16.25px]',
        dark
          ? 'border border-white/10 bg-white/[0.06] text-white/70'
          : 'border border-g200 bg-[linear-gradient(#fff,#fbfbfb_93%,#f6f6f6)] text-g600 shadow-[0_1px_2px_rgba(21,18,26,0.05)]',
      )}
    >
      <i className={cn('grid size-6 place-items-center rounded-full text-brand', dark ? 'bg-white/10' : 'bg-g100')}>
        <Icon className='size-3.5 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:scale-125' />
      </i>
      {children}
    </motion.p>
  );
}

/** A heading whose words rise out of masks one after another (twicsy hero h1). */
export function MaskTitle({
  text,
  as: Tag = 'h1',
  className,
  delay = 0.1,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ').filter(Boolean);
  const MotionTag = motion[Tag];
  // The heading itself is watched for entering the screen: the words start
  // hidden below their masks, so they never intersect on their own.
  return (
    <MotionTag
      className={cn('sf-h', className)}
      aria-label={text}
      initial='hidden'
      whileInView='shown'
      viewport={{ once: false }}
    >
      {words.map((w, i) => (
        <span key={i} className='sf-mask' aria-hidden='true'>
          <motion.span
            className='inline-block'
            variants={{ hidden: { y: '118%' }, shown: { y: '0%' } }}
            transition={{ duration: 0.95, ease: EXPO, delay: delay + i * 0.05 }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}
