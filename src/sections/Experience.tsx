import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BriefcaseBusiness, GraduationCap, History, MapPin } from 'lucide-react';

import { ClientLogo, hasClientLogo } from '@/components/ui/client-logo';
import { RichTitle } from '@/components/ui/rich';
import { Badge, Eyebrow, TONE_BG, TONES } from '@/components/ui/sf';
import { useExperience, type ExperienceEntry } from '@/data/experience';
import { useLang } from '@/i18n';
import { cn } from '@/lib/utils';

// Where I worked, as a scroll-driven timeline:
// - an orange line fills down the rail as the page scrolls, and each dot
//   pops when the line reaches it (scrubbed, so it runs back on the way up)
// - the entry crossing the middle of the screen is in focus, the others fade
// - on wide screens a pinned spotlight on the left shows that entry's logo,
//   start year, period and how long it lasted, swapping as you scroll

const EASE = [0.22, 1, 0.36, 1] as const;

/** The company's logo on its pastel tile; an icon where there is no logo. */
function LogoTile({ entry, i, big }: { entry: ExperienceEntry; i: number; big?: boolean }) {
  const Icon = entry.kind === 'education' ? GraduationCap : BriefcaseBusiness;
  return (
    <span
      className={cn('grid shrink-0 place-items-center', big ? 'size-24 rounded-[28px]' : 'size-14 rounded-2xl')}
      style={{ background: TONE_BG[TONES[i % TONES.length]] }}
    >
      {hasClientLogo(entry.org) ? (
        // a text wordmark (no logo file) is wider than a mark, so it's set smaller
        <ClientLogo
          org={entry.org}
          className={cn(
            'max-w-[78%]',
            entry.org === 'KHOME' ? (big ? 'text-[15px]' : 'text-[9px]') : big ? 'text-[26px]' : 'text-[15px]',
          )}
        />
      ) : (
        <Icon className={cn('text-ink', big ? 'size-10' : 'size-6')} />
      )}
    </span>
  );
}

export function Experience() {
  const { t } = useLang();
  const experience = useExperience();
  const list = useRef<HTMLOListElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // The page scrolls inside a div, so listen on the document in capture
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = list.current;
      if (!el) return;
      const mid = innerHeight * 0.5;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--fill', String(Math.min(1, Math.max(0, (mid - r.top) / r.height))));
      let a = 0;
      items.current.forEach((li, i) => {
        if (li && li.getBoundingClientRect().top < mid) a = i;
      });
      setActive(a);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const cur = experience[active] ?? experience[0];

  return (
    <section id='experience' className='bg-white px-5 py-28'>
      <div className='mx-auto grid max-w-[1180px] gap-14 lg:grid-cols-[400px_1fr] lg:gap-20'>
        {/* Left: the heading, then the spotlight, pinned while the list scrolls */}
        <div className='flex flex-col gap-10 lg:sticky lg:top-24 lg:h-fit'>
          <div className='flex flex-col items-start gap-6'>
            <Eyebrow icon={History}>{t('eyExp')}</Eyebrow>
            <RichTitle text={t('meTimelineTitle')} className='text-5xl leading-none md:text-[64px]' />
          </div>

          <div className='relative hidden overflow-hidden rounded-[36px] bg-white p-7 shadow-[0_24px_60px_-24px_rgba(21,18,26,0.22),0_0_0_1px_rgba(21,18,26,0.04)] lg:block'>
            {/* the start year, huge and faint, rolling to the next one */}
            <div className='pointer-events-none absolute top-5 right-6 h-[96px] overflow-hidden'>
              <AnimatePresence mode='popLayout' initial={false}>
                <motion.span
                  key={cur.year}
                  initial={{ y: '100%' }}
                  animate={{ y: '0%' }}
                  exit={{ y: '-100%' }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className='block font-display text-[96px] leading-none font-extrabold tracking-[-0.05em] text-g100'
                >
                  {cur.year}
                </motion.span>
              </AnimatePresence>
            </div>

            <AnimatePresence mode='wait' initial={false}>
              <motion.div
                key={cur.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE }}
                className='relative flex flex-col items-start gap-5'
              >
                <LogoTile entry={cur} i={active} big />
                <div className='flex flex-col gap-1.5'>
                  <p className='font-display text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink'>{cur.org}</p>
                  <p className='flex items-center gap-1.5 text-sm text-g500'>
                    <MapPin className='size-3.5' />
                    {cur.location}
                  </p>
                </div>
                <div className='flex flex-wrap gap-2'>
                  <span className='rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-semibold text-white'>{cur.duration}</span>
                  <span className='rounded-full bg-g100 px-3.5 py-1.5 text-[13px] font-semibold text-ink'>{cur.period}</span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* where we are in the list */}
            <div className='relative mt-7 flex gap-1.5'>
              {experience.map((e, i) => (
                <i
                  key={e.id}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-500 ease-(--spring-out)',
                    i === active ? 'w-8 bg-brand' : i < active ? 'w-1.5 bg-ink' : 'w-1.5 bg-g200',
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: the timeline */}
        <ol ref={list} className='relative flex flex-col gap-4 pl-10 md:pl-14' style={{ '--fill': 0 } as React.CSSProperties}>
          {/* the rail and its orange fill */}
          <span aria-hidden='true' className='absolute top-3 bottom-3 left-[11px] w-0.5 rounded-full bg-g100 md:left-[19px]' />
          <span
            aria-hidden='true'
            className='absolute top-3 bottom-3 left-[11px] w-0.5 origin-top rounded-full bg-brand md:left-[19px]'
            style={{ transform: 'scaleY(var(--fill))' }}
          />

          {experience.map((entry, i) => {
            const on = i === active;
            const past = i <= active;
            return (
              <li
                key={entry.id}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className='relative'
              >
                {/* the dot */}
                <span
                  aria-hidden='true'
                  className={cn(
                    'absolute top-8 -left-10 grid size-6 place-items-center rounded-full border-2 bg-white transition-[border-color,transform] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] md:-left-14 md:size-10',
                    past ? 'scale-100 border-brand' : 'scale-75 border-g200',
                  )}
                >
                  <i
                    className={cn(
                      'size-2 rounded-full transition-[background-color,transform] duration-500 md:size-3',
                      past ? 'scale-100 bg-brand' : 'scale-50 bg-g200',
                    )}
                  />
                </span>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  <div
                    className={cn(
                      'rounded-[28px] px-6 py-6 transition-[background-color,box-shadow,opacity] duration-500 md:px-8 md:py-7',
                      on
                        ? 'bg-white opacity-100 shadow-[0_24px_50px_-22px_rgba(21,18,26,0.28),0_0_0_1px_rgba(21,18,26,0.04)]'
                        : 'bg-transparent opacity-45 shadow-none',
                    )}
                  >
                    <div className='flex flex-wrap items-center justify-between gap-3'>
                      <div className='flex items-center gap-3'>
                        {/* the logo sits in the card where the spotlight isn't shown */}
                        <span className='lg:hidden'>
                          <LogoTile entry={entry} i={i} />
                        </span>
                        <Badge tone={TONES[i % TONES.length]}>{entry.org}</Badge>
                      </div>
                      <span className='text-[13px] font-semibold text-g500 tabular-nums'>{entry.period}</span>
                    </div>
                    <h3 className='mt-4 font-display text-2xl leading-tight font-bold tracking-[-0.03em] text-ink md:text-[28px]'>
                      {entry.title}
                    </h3>
                    <p className='mt-1 flex items-center gap-1.5 text-sm text-g500'>
                      {entry.kind === 'education' ? (
                        <GraduationCap className='size-3.5' />
                      ) : (
                        <BriefcaseBusiness className='size-3.5' />
                      )}
                      {entry.location} · {entry.duration}
                    </p>
                    <p className='mt-3 text-[15px] leading-[1.65] text-g700'>{entry.description}</p>
                  </div>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
