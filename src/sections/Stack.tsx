import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { Layers } from 'lucide-react';

import { RichTitle } from '@/components/ui/rich';
import { Badge, Eyebrow, TONE_BG, TONES } from '@/components/ui/sf';
import { CATEGORIES, HEADINGS } from '@/data/skills';
import { TechLogo } from '@/data/tech-logos';
import { useLang } from '@/i18n';
import { cn } from '@/lib/utils';

// The stack as a toolbox: the categories down the left (a row of pills on
// phones), and the open category on a pastel panel as big logo tiles that pop
// in one after another. While the section is on screen it moves to the next
// category on its own, with a bar filling under the open one; hovering the
// box or picking a category stops the clock.

const STEP = 4200;
const EASE = [0.22, 1, 0.36, 1] as const;

export function Stack() {
  const { t, lang } = useLang();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.4 });
  const [open, setOpen] = useState(0);
  const [hold, setHold] = useState(false); // hovered
  const [picked, setPicked] = useState(false); // chosen by hand: no more auto-advance
  const running = inView && !hold && !picked;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setOpen((o) => (o + 1) % CATEGORIES.length), STEP);
    return () => clearTimeout(id);
  }, [running, open]);

  const cat = CATEGORIES[open];
  const tone = TONES[open % TONES.length];

  return (
    <section id='stack' className='bg-white px-5 py-28'>
      <div className='mx-auto flex max-w-[1240px] flex-col items-center gap-14'>
        <div className='flex flex-col items-center gap-7 text-center'>
          <Eyebrow icon={Layers}>{t('eyStack')}</Eyebrow>
          <RichTitle text={t('stackTitle')} className='text-5xl leading-none md:text-[72px]' />
        </div>

        <div
          ref={box}
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          className='grid w-full gap-6 lg:grid-cols-[300px_1fr] lg:gap-8'
        >
          {/* Categories */}
          <div
            role='tablist'
            aria-label={t('eyStack')}
            className='-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0'
          >
            {CATEGORIES.map((c, i) => {
              const on = i === open;
              return (
                <button
                  key={c.id}
                  role='tab'
                  aria-selected={on}
                  onClick={() => {
                    setOpen(i);
                    setPicked(true);
                  }}
                  className={cn(
                    'group relative flex shrink-0 items-center justify-between gap-4 overflow-hidden rounded-full px-5 py-3 text-left whitespace-nowrap transition-[background-color,color,box-shadow] duration-300 lg:rounded-2xl lg:py-3.5',
                    on
                      ? 'bg-white text-ink shadow-[0_12px_30px_-14px_rgba(21,18,26,0.3),0_0_0_1px_rgba(21,18,26,0.05)]'
                      : 'bg-g100 text-g600 hover:text-ink lg:bg-transparent lg:hover:bg-g100',
                  )}
                >
                  <span className='flex items-center gap-3'>
                    <i
                      className='size-2.5 rounded-full transition-transform duration-300 group-hover:scale-125'
                      style={{ background: on ? '#ff422a' : TONE_BG[TONES[i % TONES.length]] }}
                    />
                    <span className='font-display text-[15px] font-bold tracking-[-0.01em] lg:text-[17px]'>
                      {HEADINGS[lang][c.id]}
                    </span>
                  </span>
                  <span className='hidden text-[13px] font-semibold text-g500 tabular-nums lg:inline'>
                    {String(c.items.length).padStart(2, '0')}
                  </span>
                  {/* time left before the next category */}
                  {on && running && (
                    <motion.i
                      key={open}
                      aria-hidden='true'
                      className='absolute bottom-0 left-0 h-[3px] w-full origin-left bg-brand'
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: STEP / 1000, ease: 'linear' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* The open category */}
          <div
            className='relative min-h-[420px] overflow-hidden rounded-[32px] p-6 transition-[background-color] duration-500 md:rounded-[40px] md:p-10'
            style={{ background: TONE_BG[tone] }}
          >
            {/* the count, huge and faint */}
            <span
              aria-hidden='true'
              className='pointer-events-none absolute -right-2 -bottom-10 font-display text-[200px] leading-none font-extrabold tracking-[-0.06em] text-white/60 select-none'
            >
              {String(cat.items.length).padStart(2, '0')}
            </span>

            <AnimatePresence mode='wait' initial={false}>
              <motion.div key={cat.id} className='relative flex flex-col gap-8' initial='hidden' animate='shown' exit='gone'>
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0 }, gone: { opacity: 0, y: -8 } }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <Badge tone={tone}>{HEADINGS[lang][cat.id]}</Badge>
                </motion.div>
                <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4'>
                  {cat.items.map((item, i) => (
                    <motion.li
                      key={item.label}
                      variants={{
                        hidden: { opacity: 0, y: 24, scale: 0.85 },
                        shown: { opacity: 1, y: 0, scale: 1 },
                        gone: { opacity: 0, y: -10, scale: 0.95 },
                      }}
                      transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.05 + i * 0.045 }}
                      className='group flex flex-col items-center gap-3 rounded-3xl bg-white px-3 py-6 shadow-[0_1px_2px_rgba(21,18,26,0.05)] transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 hover:shadow-[0_18px_34px_-16px_rgba(21,18,26,0.3)]'
                    >
                      <span className='grid size-14 place-items-center rounded-2xl bg-g50 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:scale-110 group-hover:-rotate-6'>
                        <TechLogo {...item} className='size-8' />
                      </span>
                      <span className='text-center text-sm font-semibold text-ink'>{item.label}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
