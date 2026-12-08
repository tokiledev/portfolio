import * as React from 'react';
import { motion, useInView } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

// Text pieces from Social Fame's hero and "how it works" chat, without the
// clay emojis: round icon stickers that pop in, words rising out of masks,
// and chat text whose words fade in one by one with a pink marker sweeping
// behind the key phrase.
//
// Copy markers (translated strings use them):
//   **words**  → ink (the dark, important words)
//   ==words==  → pink marker
//   {name}     → an inline element passed in `inline`

export type Seg = { kind: 'text' | 'ink' | 'mark' | 'slot'; value: string };

export function parse(src: string): Seg[] {
  return src
    .split(/(\*\*[^*]+\*\*|==[^=]+==|\{\w+\})/)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith('**')) return { kind: 'ink', value: part.slice(2, -2) };
      if (part.startsWith('==')) return { kind: 'mark', value: part.slice(2, -2) };
      if (/^\{\w+\}$/.test(part)) return { kind: 'slot', value: part.slice(1, -1) };
      return { kind: 'text', value: part };
    });
}

/** The plain words of a marked-up string, for aria-labels. */
export const plain = (src: string) =>
  src
    .replace(/\*\*|==/g, '')
    .replace(/\s*\{\w+\}\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const STICKER_BG = {
  purple: 'linear-gradient(135deg,#a48ef5,#7c5ce0)',
  orange: 'linear-gradient(135deg,#ff8a6b,#ff422a)',
  green: 'linear-gradient(135deg,#36d47a,#14a15a)',
  pink: 'linear-gradient(135deg,#ff8fc8,#e83c8d)',
  sky: 'linear-gradient(135deg,#7cd4ff,#0095f6)',
  ink: 'linear-gradient(135deg,#3b3542,#15121a)',
} as const;
export type StickerColor = keyof typeof STICKER_BG;

/** A round, glossy icon sticker: pops in with a spring, tilts on hover. */
export function Sticker({
  icon: Icon,
  color = 'purple',
  className,
  delay = 0.3,
  tilt = -8,
}: {
  icon: LucideIcon;
  color?: StickerColor;
  className?: string;
  delay?: number;
  tilt?: number;
}) {
  return (
    <motion.span
      aria-hidden='true'
      className={cn('relative inline-grid shrink-0 place-items-center rounded-full text-white', className)}
      style={{
        background: STICKER_BG[color],
        boxShadow:
          'inset 0 -0.06em 0.1em rgba(0,0,0,0.18), inset 0 0.05em 0.06em rgba(255,255,255,0.55), 0 0.12em 0.3em rgba(21,18,26,0.18)',
      }}
      initial={{ scale: 0, rotate: -40 }}
      whileInView={{ scale: 1, rotate: tilt }}
      viewport={{ once: false }}
      whileHover={{ scale: 1.12, rotate: tilt + 16 }}
      transition={{ type: 'spring', stiffness: 320, damping: 13, delay }}
    >
      <Icon className='size-[52%]' strokeWidth={2.4} />
    </motion.span>
  );
}

const EXPO = [0.16, 1, 0.3, 1] as const;

/** A heading whose words rise out of masks in turn; {slots} pop in between. */
export function RichTitle({
  text,
  inline = {},
  as: Tag = 'h2',
  className,
  delay = 0.1,
}: {
  text: string;
  inline?: Record<string, React.ReactNode>;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
}) {
  const MotionTag = motion[Tag];
  let i = 0;
  // Keyed by the text: a language switch remounts the heading, so words the
  // new language adds rise in too instead of staying hidden in their masks.
  return (
    <MotionTag
      key={text}
      className={cn('sf-h', className)}
      aria-label={plain(text)}
      initial='hidden'
      whileInView='shown'
      viewport={{ once: false }}
    >
      {parse(text).map((seg, s) => {
        if (seg.kind === 'slot')
          return (
            <span key={s} aria-hidden='true' className='mx-[0.04em] inline-block align-[-0.16em]'>
              {inline[seg.value]}
            </span>
          );
        return seg.value
          .split(/\s+/)
          .filter(Boolean)
          .map((w) => {
            const k = i++;
            return (
              <span key={`${s}-${k}`} className='sf-mask' aria-hidden='true'>
                <motion.span
                  className={cn('inline-block', seg.kind === 'mark' && 'text-purple')}
                  variants={{ hidden: { y: '118%' }, shown: { y: '0%' } }}
                  transition={{ duration: 0.95, ease: EXPO, delay: delay + k * 0.05 }}
                >
                  {w}
                </motion.span>
              </span>
            );
          });
      })}
    </MotionTag>
  );
}

/** Chat text: grey words fade in one after another, ink words stand out,
 *  and the marked phrase gets a pink marker sweeping in behind it. */
export function ChatText({
  text,
  inline = {},
  start = true,
  className,
  onDone,
}: {
  text: string;
  inline?: Record<string, React.ReactNode>;
  /** Begin revealing (e.g. once the typing dots are done). */
  start?: boolean;
  className?: string;
  onDone?: () => void;
}) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, { once: false, amount: 0.6 });
  const go = seen && start;
  const segs = parse(text);
  const total = segs.reduce((n, s) => n + (s.kind === 'slot' ? 1 : s.value.split(/\s+/).filter(Boolean).length), 0);
  const STEP = 0.045;

  React.useEffect(() => {
    if (!go || !onDone) return;
    const id = setTimeout(onDone, (total * STEP + 0.4) * 1000);
    return () => clearTimeout(id);
  }, [go, onDone, total]);

  let i = 0;
  const word = (w: string, cls?: string) => {
    const k = i++;
    return (
      <motion.span
        key={`w${k}`}
        className={cn('inline-block', cls)}
        initial={{ opacity: 0, y: '0.15em' }}
        animate={go ? { opacity: 1, y: '0em' } : { opacity: 0, y: '0.15em' }}
        transition={{ duration: 0.35, delay: k * STEP }}
      >
        {w}
      </motion.span>
    );
  };

  return (
    <p ref={ref} className={cn('m-0', className)}>
      {segs.map((seg, s) => {
        if (seg.kind === 'slot') {
          const k = i++;
          return (
            <motion.span
              key={s}
              aria-hidden='true'
              className='mx-[0.08em] inline-block align-middle'
              initial={{ scale: 0 }}
              animate={{ scale: go ? 1 : 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 14, delay: k * STEP }}
            >
              {inline[seg.value]}
            </motion.span>
          );
        }
        const at = i * STEP;
        const words = seg.value.split(/(\s+)/);
        const parts = words.map((w, j) =>
          /^\s+$/.test(w) ? (
            <React.Fragment key={`s${j}`}>{w}</React.Fragment>
          ) : w ? (
            word(w, seg.kind !== 'text' ? 'text-ink' : undefined)
          ) : null,
        );
        if (seg.kind !== 'mark') return <React.Fragment key={s}>{parts}</React.Fragment>;
        return (
          <motion.span
            key={s}
            className='rounded-[0.25em] px-[0.17em] pb-[0.125em] [box-decoration-break:clone]'
            style={{
              backgroundImage: 'linear-gradient(180deg,transparent 50%,#f4c8f1 50% 92%,transparent 92%)',
              backgroundRepeat: 'no-repeat',
            }}
            initial={{ backgroundSize: '0% 100%' }}
            animate={{ backgroundSize: go ? '100% 100%' : '0% 100%' }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: at + 0.1 }}
          >
            {parts}
          </motion.span>
        );
      })}
    </p>
  );
}
