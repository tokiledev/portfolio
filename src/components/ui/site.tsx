import * as React from 'react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

import { CvPicker, openCvPicker } from '@/components/ui/cv-picker';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { BtnText, sfButton } from '@/components/ui/sf';
import { TechChip, type Tech } from '@/data/tech-logos';
import { PROJECT_GROUPS } from '@/data/projects';
import { useLang, type StringKey } from '@/i18n';
import { cn } from '@/lib/utils';

// Site chrome in the New Social Fame look (newsocialfame/site.css): the
// 64px header with the centre pill and its sliding highlight, the footer
// with link columns, a "got a project" card and the giant wordmark cut off
// by the page end, and a marquee of tool chips.
//
// The site is one long page (/) plus case studies (/projects/:id). Menu
// items are sections of the long page, addressed as /#<id>.

export const SECTIONS: { id: string; key: StringKey }[] = [
  { id: 'top', key: 'home' },
  { id: 'about', key: 'eyAbout' },
  { id: 'work', key: 'eyWork' },
  { id: 'stack', key: 'skillsTitle' },
  { id: 'contact', key: 'navContact' },
];

/** Go to a section of the long page: scroll there if we're on it, else open it. */
export function useGoTo() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback(
    (id: string) => {
      const el = pathname === '/' ? document.getElementById(id) : null;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `${import.meta.env.BASE_URL}#${id}`);
      } else {
        navigate({ pathname: '/', hash: `#${id}` });
      }
    },
    [navigate, pathname],
  );
}

/** The wordmark: name in the display font with an orange dot that pops on hover. */
function Logo() {
  const go = useGoTo();
  return (
    <a
      href={`${import.meta.env.BASE_URL}#top`}
      onClick={(e) => {
        e.preventDefault();
        go('top');
      }}
      className='group flex items-center gap-1 font-display text-[26px] leading-none font-bold tracking-[-0.03em] text-ink'
    >
      Touqeer
      <i className='mt-2 size-2 rounded-full bg-brand transition-transform duration-300 ease-[cubic-bezier(.68,-.55,.265,1.55)] group-hover:scale-150' />
    </a>
  );
}

/** A link to a section of the long page. */
const SectionLink = React.forwardRef<
  HTMLAnchorElement,
  Omit<React.ComponentPropsWithoutRef<'a'>, 'href'> & { id: string; onDone?: () => void }
>(function SectionLink({ id, children, onDone, ...props }, ref) {
  const go = useGoTo();
  return (
    <a
      {...props}
      ref={ref}
      href={`${import.meta.env.BASE_URL}#${id}`}
      onClick={(e) => {
        e.preventDefault();
        go(id);
        onDone?.();
      }}
    >
      {children}
    </a>
  );
});

/** The fixed header: logo, centre pill with a white pill sliding under the
 *  hovered (or current) section, language, and the orange "hire me" button. */
export function SiteNav({ active }: { active?: string }) {
  const { t } = useLang();
  const wrap = useRef<HTMLElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const [open, setOpen] = useState(false);
  const current = SECTIONS.findIndex((s) => s.id === active);
  const target = hovered ?? (current >= 0 ? current : null);

  useLayoutEffect(() => {
    const place = () => {
      const el = target === null ? null : links.current[target];
      if (!el || !wrap.current) return setPill(null);
      setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [target, t]);

  return (
    <header className='fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between gap-2 px-4 md:px-8'>
      <div className='absolute inset-0 -z-10 bg-white/85 shadow-[0_0_0_1px_rgba(21,18,26,0.06),0_8px_24px_rgba(0,0,0,0.04)] backdrop-blur-[16px] backdrop-saturate-[1.4]' />

      <div className='flex flex-1 items-center'>
        <Logo />
      </div>

      {/* Centre pill (desktop) */}
      <nav
        ref={wrap}
        aria-label='Main'
        onMouseLeave={() => setHovered(null)}
        className='relative hidden items-center gap-1 rounded-full bg-g100 p-[5px] md:flex'
      >
        {pill && (
          <span
            aria-hidden='true'
            className='absolute top-[5px] left-0 h-9 rounded-full bg-white shadow-[0_1px_2px_#3a1b4714,0_4px_10px_#3a1b470f] transition-[transform,width] duration-[260ms] ease-(--spring-out)'
            style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
          />
        )}
        {SECTIONS.map((s, i) => (
          <SectionLink
            key={s.id}
            id={s.id}
            ref={(el) => {
              links.current[i] = el;
            }}
            onMouseEnter={() => setHovered(i)}
            aria-current={i === current ? 'true' : undefined}
            className={cn(
              'relative z-10 rounded-full px-4 py-[9px] text-sm leading-[17.5px] font-medium whitespace-nowrap transition-colors duration-150',
              i === target ? 'text-ink' : 'text-g700 hover:text-ink',
            )}
          >
            {t(s.key)}
          </SectionLink>
        ))}
      </nav>

      <div className='flex flex-1 items-center justify-end gap-2.5'>
        <LanguageSwitcher />
        <SectionLink id='contact' {...sfButton('brand', 'sm', 'hidden h-11 sm:inline-flex')}>
          <BtnText text={t('hireMe')} />
        </SectionLink>

        {/* Phones: round menu button with a dropdown */}
        <button
          type='button'
          aria-label='Menu'
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className='grid size-11 place-items-center rounded-full bg-g100 text-ink shadow-[inset_0_0_12px_#ffffffb3,inset_0_1px_0_#fff,0_1px_2px_#3a1b4712] active:scale-95 md:hidden'
        >
          <svg
            viewBox='0 0 24 24'
            className='size-[22px]'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
          >
            <path d={open ? 'M6 6l12 12' : 'M4 8h16'} />
            <path d={open ? 'M18 6L6 18' : 'M4 16h16'} />
          </svg>
        </button>
      </div>

      {open && (
        <>
          <div className='fixed inset-0 top-16 z-40 md:hidden' onClick={() => setOpen(false)} />
          <motion.nav
            aria-label='Main'
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className='absolute top-[68px] right-4 left-4 z-50 flex flex-col gap-1 rounded-3xl bg-white p-2 shadow-[0_24px_60px_-24px_rgba(21,18,26,0.35),0_0_0_1px_rgba(21,18,26,0.05)] md:hidden'
          >
            {SECTIONS.map((s, i) => (
              <SectionLink
                key={s.id}
                id={s.id}
                onDone={() => setOpen(false)}
                className={cn(
                  'rounded-2xl px-4 py-3 font-display text-xl font-bold tracking-[-0.03em]',
                  i === current ? 'bg-ink text-white' : 'text-ink hover:bg-g100',
                )}
              >
                {t(s.key)}
              </SectionLink>
            ))}
          </motion.nav>
        </>
      )}
    </header>
  );
}

const FT_LINK = 'inline-flex items-center gap-1.5 text-[15px] leading-[22px] font-medium text-ink';

/** The footer: link columns, the "got a project" card and the giant wordmark. */
export function SiteFooter() {
  const { t } = useLang();
  const out = (key: string, href: string, label: React.ReactNode) => (
    <a
      key={key}
      href={href}
      target={href.startsWith('mailto') ? undefined : '_blank'}
      rel='noopener noreferrer'
      className={FT_LINK}
    >
      <span className='sf-ftlink'>{label}</span>
      <ArrowUpRight className='size-3.5 text-g500' />
    </a>
  );
  const cols: { title: string; links: React.ReactNode[] }[] = [
    {
      title: t('footerPages'),
      links: SECTIONS.map((s) => (
        <SectionLink key={s.id} id={s.id} className={FT_LINK}>
          <span className='sf-ftlink'>{t(s.key)}</span>
        </SectionLink>
      )),
    },
    {
      title: t('footerWork'),
      links: PROJECT_GROUPS.map((g) => (
        <SectionLink key={g.slug} id={`work-${g.slug}`} className={FT_LINK}>
          <span className='sf-ftlink'>{t(g.labelKey)}</span>
        </SectionLink>
      )),
    },
    {
      title: t('footerReach'),
      links: [
        out('mail', 'mailto:ahmadtouqeer1995@gmail.com', 'Email'),
        out('wa', 'https://wa.me/33651964771', 'WhatsApp'),
        out('li', 'https://www.linkedin.com/in/touqeer-ahmad-a788353a2', 'LinkedIn'),
        <button key='cv' type='button' onClick={openCvPicker} className={cn(FT_LINK, 'cursor-pointer')}>
          <span className='sf-ftlink'>{t('downloadCv')}</span>
          <ArrowUpRight className='size-3.5 text-g500' />
        </button>,
      ],
    },
  ];

  return (
    <footer className='relative overflow-hidden bg-white pt-24'>
      <CvPicker />
      <div className='mx-auto flex max-w-[1240px] flex-col gap-14 px-6 md:flex-row md:items-start md:justify-between'>
        {/* Got a project card */}
        <SectionLink
          id='contact'
          className='flex w-full max-w-[440px] items-center gap-5 rounded-[36px] bg-white p-4 shadow-[0_24px_60px_-24px_rgba(21,18,26,0.22),0_0_0_1px_rgba(21,18,26,0.03)] transition-[translate,box-shadow] duration-300 hover:-translate-y-[3px] hover:shadow-[0_30px_70px_-24px_rgba(21,18,26,0.3),0_0_0_1px_rgba(21,18,26,0.03)]'
        >
          <span className='grid size-32 shrink-0 place-items-center rounded-3xl bg-g100 sm:size-[168px]'>
            <img
              src={`${import.meta.env.BASE_URL}ahmad-touqeer.jpg`}
              alt=''
              className='size-20 rounded-full border-[3px] border-white object-cover sm:size-24'
            />
          </span>
          <span>
            <b className='block font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] sm:text-[34px]'>
              {t('footerCta')}
            </b>
            <small className='mt-2.5 block text-sm leading-[22px] font-medium text-g600'>{t('footerCtaText')}</small>
          </span>
        </SectionLink>

        <div className='grid grid-cols-2 gap-10 sm:grid-cols-3 md:gap-16'>
          {cols.map((col) => (
            <div key={col.title}>
              <h2 className='mb-3.5 pb-2.5 text-base font-normal text-g600'>{col.title}</h2>
              <ul className='flex flex-col gap-3.5'>
                {col.links.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Giant wordmark, cut by the page end; letters rise in one by one */}
      <motion.p
        aria-hidden='true'
        initial='hidden'
        whileInView='shown'
        viewport={{ once: false }}
        className='mt-10 h-[0.733em] overflow-hidden text-center font-display text-[19.5vw] leading-[1.135] font-extrabold tracking-[-0.03em] whitespace-nowrap select-none'
      >
        {[...'Touqeer'].map((c, i, all) => (
          <motion.span
            key={i}
            // one pastel gradient across the whole word: each letter shows its slice of it
            className='inline-block bg-[linear-gradient(90deg,#c9b3f4_0%,#f3a6dc_35%,#9fd6ec_70%,#a6e0b6_100%)] bg-clip-text text-transparent'
            style={{ backgroundSize: `${all.length * 100}% 100%`, backgroundPosition: `${(i / (all.length - 1)) * 100}% 0` }}
            variants={{ hidden: { y: '60%', opacity: 0 }, shown: { y: '0%', opacity: 1 } }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.045 }}
          >
            {c}
          </motion.span>
        ))}
      </motion.p>
    </footer>
  );
}

/** An endless row of tool chips that drifts sideways and pauses on hover. */
export function TechMarquee({ items, className }: { items: Tech[]; className?: string }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className='flex shrink-0 items-center gap-2.5 pr-2.5'>
      {items.map((item) => (
        <li key={item.label}>
          <TechChip {...item} size='lg' />
        </li>
      ))}
    </ul>
  );
  return (
    <div
      className={cn(
        'group flex overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]',
        className,
      )}
    >
      <div className='sf-marquee flex group-hover:[animation-play-state:paused]'>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
