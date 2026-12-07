import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness } from 'lucide-react';

import { hostOf, MacWindow } from '@/components/ui/mac-window';
import { RichTitle } from '@/components/ui/rich';
import { Badge, Eyebrow, TONES } from '@/components/ui/sf';
import { PROJECT_GROUPS, useProjects } from '@/data/projects';
import { useLang } from '@/i18n';
import { cn } from '@/lib/utils';

// Work, one project at a time on a full screen: the site's screenshot in a
// macOS window (traffic lights, the project's address; no laptop around it). A grey pill with arrows slides
// the projects left and right; the screen can be swiped or dragged too, and
// the keyboard arrows work while the section is on screen. Under the window:
// badge, title, live link and the case study.

const EASE = [0.22, 1, 0.36, 1] as const;

export function Work({ group, onGroup }: { group: string; onGroup: (slug: string) => void }) {
  const { t } = useLang();
  const projects = useProjects();
  const sec = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const active = PROJECT_GROUPS.find((g) => g.slug === group) ?? PROJECT_GROUPS[0];
  const list = projects.filter((p) => active.kinds.includes(p.kind));
  const n = list.length;

  // [index, direction of the last move]
  const [[idx, dir], setIdx] = useState<[number, number]>([0, 0]);
  const go = (d: number) => setIdx(([i]) => [(i + d + n) % n, d]);
  useEffect(() => setIdx([0, 0]), [active.slug]);
  const p = list[Math.min(idx, n - 1)];

  // keyboard arrows while the section is on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const r = sec.current?.getBoundingClientRect();
      if (!r || r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useLayoutEffect(() => {
    const place = () => {
      const el = tabs.current[PROJECT_GROUPS.indexOf(active)];
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active, t]);

  if (!p) return null;
  const host = hostOf(p);
  const slide = {
    enter: (d: number) => ({ x: d >= 0 ? '100%' : '-100%' }),
    center: { x: '0%' },
    exit: (d: number) => ({ x: d >= 0 ? '-100%' : '100%' }),
  };

  return (
    <section
      ref={sec}
      id='work'
      className='flex min-h-screen flex-col justify-center bg-white px-5 pt-20 pb-12'
      // the window is as wide as the screen height allows, so the whole section fits on one screen
      style={{ '--mb': 'min(1060px, max(620px, calc((100svh - 470px) * 1.6)))' } as React.CSSProperties}
    >
      <div className='mx-auto flex w-full max-w-[1280px] flex-col items-center gap-8'>
        <div className='flex flex-col items-center gap-5 text-center'>
          <Eyebrow icon={BriefcaseBusiness}>{t('eyWork')}</Eyebrow>
          <RichTitle text={t('workTitle')} className='text-5xl leading-none md:text-[72px]' />
        </div>

        {/* Group tabs (hidden when only one group is left) */}
        <div
          role='tablist'
          hidden={PROJECT_GROUPS.length < 2}
          className='relative flex max-w-full gap-1 overflow-x-auto rounded-full bg-g100 p-[5px]'
        >
          {pill && (
            <span
              aria-hidden='true'
              className='absolute top-[5px] left-0 h-11 rounded-full bg-ink transition-[transform,width] duration-[260ms] ease-(--spring-out)'
              style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
            />
          )}
          {PROJECT_GROUPS.map((g, i) => {
            const on = g.slug === active.slug;
            return (
              <button
                key={g.slug}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role='tab'
                aria-selected={on}
                onClick={() => onGroup(g.slug)}
                className={cn(
                  'relative z-10 flex h-11 items-center rounded-full px-5 text-[15px] font-medium whitespace-nowrap transition-colors duration-200',
                  on ? 'text-white' : 'text-g700 hover:text-ink',
                )}
              >
                {t(g.labelKey)}
              </button>
            );
          })}
        </div>

        {/* A macOS window: toolbar with traffic lights and the address, then the
            picture, which slides left and right */}
        <MacWindow host={host} className='max-w-(--mb)' bodyClassName='aspect-[16/10]'>
          <AnimatePresence initial={false} custom={dir}>
            <motion.img
              key={p.id}
              src={p.image}
              alt={p.title}
              draggable={false}
              custom={dir}
              variants={slide}
              initial='enter'
              animate='center'
              exit='exit'
              transition={{ duration: 0.65, ease: EASE }}
              drag={n > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -70) go(1);
                else if (info.offset.x > 70) go(-1);
              }}
              className={cn(
                'absolute inset-0 size-full cursor-grab select-none active:cursor-grabbing',
                p.fit === 'contain' ? 'object-contain' : 'object-cover object-top',
              )}
            />
          </AnimatePresence>
        </MacWindow>
        {/* About this project, and the arrows */}
        <div className='flex w-full max-w-(--mb) flex-col gap-6 md:flex-row md:items-end md:justify-between'>
          <AnimatePresence mode='wait' initial={false}>
            <motion.div
              key={p.id}
              className='flex min-w-0 flex-col gap-2'
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <Badge tone={TONES[idx % TONES.length]}>{p.industry}</Badge>
              <Link
                to={`/projects/${p.id}/`}
                className='font-display text-3xl leading-[1.1] font-bold tracking-[-0.03em] text-ink md:text-4xl'
              >
                {p.title}
              </Link>
              <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-g600'>
                {p.date && <span>{p.date}</span>}
                {p.url && (
                  <a
                    href={p.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='sf-link flex items-center gap-1 font-medium'
                  >
                    {host}
                    <ArrowUpRight className='size-3.5' />
                  </a>
                )}
                <Link to={`/projects/${p.id}/`} className='sf-link flex items-center gap-1 font-semibold text-ink'>
                  {t('workOpen')}
                  <ArrowRight className='size-3.5' />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {n > 1 && (
            <div className='flex shrink-0 items-center gap-1 self-start rounded-full bg-g100 p-[5px] md:self-auto'>
              <button
                type='button'
                aria-label='Previous project'
                onClick={() => go(-1)}
                className='grid size-11 place-items-center rounded-full text-ink transition-[background-color,box-shadow,transform] duration-200 hover:bg-white hover:shadow-[0_1px_2px_#3a1b4714,0_4px_10px_#3a1b470f] active:scale-95'
              >
                <ArrowLeft className='size-[18px]' />
              </button>
              <span className='min-w-[64px] text-center text-sm font-semibold text-ink tabular-nums'>
                {String(idx + 1).padStart(2, '0')}
                <span className='text-g500'> / {String(n).padStart(2, '0')}</span>
              </span>
              <button
                type='button'
                aria-label='Next project'
                onClick={() => go(1)}
                className='grid size-11 place-items-center rounded-full bg-brand text-white shadow-[0_4px_12px_-4px_rgba(255,66,42,0.6)] transition-transform duration-200 hover:scale-105 active:scale-95'
              >
                <ArrowRight className='size-[18px]' />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
