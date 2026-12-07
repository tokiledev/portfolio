import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Bot, Check, FileText, Layers, MousePointer2, Search } from 'lucide-react';

import { RichTitle, Sticker } from '@/components/ui/rich';
import { Eyebrow } from '@/components/ui/sf';
import { TechLogo } from '@/data/tech-logos';
import { useLang, type StringKey } from '@/i18n';
import { cn } from '@/lib/utils';

// "What I do" as Social Fame's step cards (howsteps): four pastel cards with
// 32px corners, each with a small animated mock-up on top (the dial, a
// search field, switches flipping on, a deploy pill), then a title and text.

const EASE = [0.22, 1, 0.36, 1] as const;

/** True while the element is well inside the screen: plays again on the way back up. */
function useStart<T extends Element>() {
  const ref = useRef<T>(null);
  const on = useInView(ref, { once: false, amount: 0.5 });
  return [ref, on] as const;
}

/** Social Fame's dial: a ring that fills pink to red, the knob riding its
 *  end, a sticker in the middle and a cursor pulling the knob. */
function Dial() {
  const [ref, on] = useStart<HTMLDivElement>();
  const R = 84;
  const C = 2 * Math.PI * R;
  const SWEEP = 0.72; // how far the ring fills
  return (
    <div ref={ref} className='relative mx-auto size-[200px]'>
      <div className='absolute inset-0 rounded-full bg-[linear-gradient(160deg,#fff,#efedf4)] shadow-[inset_0_2px_0_#fff,inset_0_-3px_6px_rgba(40,16,120,0.08),0_18px_34px_-10px_rgba(40,16,120,0.2)]' />
      <svg viewBox='0 0 200 200' className='absolute inset-0 -rotate-90'>
        <defs>
          <linearGradient id='dial' x1='0' y1='1' x2='1' y2='0'>
            <stop offset='0' stopColor='#ff5f8a' />
            <stop offset='1' stopColor='#ff422a' />
          </linearGradient>
        </defs>
        <circle cx='100' cy='100' r={R} fill='none' stroke='#ebe8f1' strokeWidth='14' />
        <motion.circle
          cx='100'
          cy='100'
          r={R}
          fill='none'
          stroke='url(#dial)'
          strokeWidth='14'
          strokeLinecap='round'
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: on ? C * (1 - SWEEP) : C }}
          transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}
        />
      </svg>
      {/* knob riding the end of the ring */}
      <motion.div
        className='absolute inset-0'
        initial={{ rotate: 0 }}
        animate={{ rotate: on ? 360 * SWEEP : 0 }}
        transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}
      >
        <span className='absolute top-[9px] left-1/2 -ml-4 size-8 rounded-full bg-[linear-gradient(160deg,#fff,#efedf4)] shadow-[inset_0_2px_0_#fff,0_4px_10px_rgba(40,16,120,0.35)]' />
      </motion.div>
      <div className='absolute inset-[52px] grid place-items-center rounded-full bg-[linear-gradient(160deg,#fff,#efedf4)] shadow-[inset_0_2px_0_#fff,0_6px_16px_rgba(40,16,120,0.16)]'>
        <Sticker icon={Bot} color='orange' className='size-[64px]' tilt={-6} delay={0.2} />
      </div>
      <motion.span
        className='absolute text-ink drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]'
        initial={{ left: 150, top: 40, opacity: 0 }}
        animate={on ? { left: [150, 150, 168], top: [40, 40, 132], opacity: [0, 1, 1] } : { left: 150, top: 40, opacity: 0 }}
        transition={{ duration: 1.9, times: [0, 0.15, 1], ease: EASE, delay: 0.2 }}
      >
        <MousePointer2 className='size-7 fill-ink stroke-white' strokeWidth={1.5} />
      </motion.span>
    </div>
  );
}

/** A search box that types a question, then finds the sources. */
function SearchDemo() {
  const [ref, on] = useStart<HTMLDivElement>();
  const query = 'What does the lease say about repairs?';
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) {
      setN(0); // scrolled away: start over next time
      return;
    }
    const id = setInterval(() => setN((x) => (x >= query.length ? x : x + 1)), 38);
    return () => clearInterval(id);
  }, [on]);
  const done = n >= query.length;
  return (
    <div ref={ref} className='mx-auto flex w-[292px] flex-col gap-3'>
      <div className='rounded-[20px] bg-white p-2.5'>
        <div
          className={cn(
            'flex items-center gap-2 rounded-[14px] border-2 px-3 py-2.5 transition-[border-color,background-color,box-shadow] duration-300',
            done ? 'border-green6 bg-[#f4fbf6] shadow-[0_0_0_3px_rgba(47,158,90,0.15)]' : 'border-[#d7e9dd] bg-white',
          )}
        >
          <Search className='size-3.5 shrink-0 text-green6' />
          <span className='min-w-0 flex-1 truncate text-[13px] font-semibold text-ink'>
            {query.slice(0, n)}
            {!done && <i className='ml-px inline-block h-[15px] w-0.5 animate-pulse bg-ink align-middle' />}
          </span>
          <motion.span
            className='grid size-5 shrink-0 place-items-center rounded-full bg-[#e4f4ea] text-green6'
            initial={{ scale: 0 }}
            animate={{ scale: done ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 14 }}
          >
            <Check className='size-3' strokeWidth={3} />
          </motion.span>
        </div>
      </div>
      {['lease-2025.pdf · p. 14', 'building-rules.pdf · p. 3'].map((doc, i) => (
        <motion.div
          key={doc}
          className='flex items-center gap-2.5 rounded-2xl bg-ink px-3 py-2.5 text-white shadow-[0_12px_28px_rgba(21,18,26,0.25)]'
          initial={{ opacity: 0, x: -16, scale: 0.92 }}
          animate={done ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -16, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 + i * 0.15 }}
        >
          <span className='grid size-7 place-items-center rounded-full bg-white/10'>
            <FileText className='size-3.5' />
          </span>
          <span className='text-xs font-semibold'>{doc}</span>
        </motion.div>
      ))}
    </div>
  );
}

/** Workflow steps whose switches flip on one after another. */
function SwitchDemo() {
  const [ref, on] = useStart<HTMLDivElement>();
  const rows = [
    { label: 'New lead', src: 'typeform' },
    { label: 'Score with an LLM', src: 'claude' },
    { label: 'Write to the CRM', src: 'hubspot' },
    { label: 'Alert sales', src: 'gmail' },
  ];
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (!on) {
      setLit(0);
      return;
    }
    const id = setInterval(() => setLit((x) => (x >= rows.length ? x : x + 1)), 420);
    return () => clearInterval(id);
  }, [on, rows.length]);
  return (
    <div ref={ref} className='mx-auto flex w-[292px] flex-col gap-1.5 rounded-[22px] bg-white p-2.5'>
      {rows.map((r, i) => {
        const onRow = i < lit;
        return (
          <div
            key={r.label}
            className={cn(
              'flex items-center gap-3 rounded-[16px] px-2.5 py-2 text-sm font-medium text-ink transition-[background-color,box-shadow] duration-300',
              onRow && 'bg-[#f2fbf5] shadow-[inset_0_0_0_1.5px_#bfe9cd]',
            )}
          >
            <span className='grid size-8 place-items-center rounded-[11px] bg-g100'>
              <TechLogo label={r.label} src={r.src} className='size-4' />
            </span>
            {r.label}
            <span
              className={cn(
                'relative ml-auto h-6 w-[42px] shrink-0 rounded-full transition-colors duration-300',
                onRow ? 'bg-brand' : 'bg-g300',
              )}
            >
              <i
                className={cn(
                  'absolute top-[3px] left-[3px] size-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-transform duration-[350ms] ease-[cubic-bezier(.22,1,.36,1)]',
                  onRow && 'translate-x-[18px]',
                )}
              />
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** A small app window loading in, then a dark "live" pill pops on top. */
function DeployDemo() {
  const [ref, on] = useStart<HTMLDivElement>();
  return (
    <div ref={ref} className='relative mx-auto w-[292px]'>
      <div className='overflow-hidden rounded-[20px] bg-white shadow-[0_8px_24px_rgba(21,18,26,0.1)]'>
        <div className='flex items-center gap-1.5 border-b border-g100 px-3 py-2.5'>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <i key={c} className='size-2 rounded-full' style={{ background: c }} />
          ))}
          <span className='ml-2 h-4 flex-1 rounded-full bg-g100' />
        </div>
        <div className='flex flex-col gap-2 p-3.5'>
          {[78, 100, 62].map((w, i) => (
            <motion.i
              key={i}
              className='block h-3 rounded-full bg-[linear-gradient(90deg,#efedf4_30%,#e2deea_50%,#efedf4_70%)] bg-[length:240%_100%]'
              style={{ width: `${w}%` }}
              animate={{ backgroundPositionX: ['100%', '-100%'] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
            />
          ))}
          <div className='mt-1 grid grid-cols-3 gap-2'>
            {['#efe3fb', '#ddf5e3', '#fbe3f7'].map((c) => (
              <i key={c} className='block h-14 rounded-xl' style={{ background: c }} />
            ))}
          </div>
        </div>
      </div>
      <motion.div
        className='absolute -bottom-5 left-6 flex h-12 items-center gap-2.5 rounded-full bg-ink py-2 pr-4 pl-2 shadow-[0_12px_28px_rgba(21,18,26,0.25)]'
        initial={{ opacity: 0, x: -16, scale: 0.9 }}
        animate={on ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -16, scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.9 }}
      >
        <span className='grid size-8 place-items-center rounded-full bg-[#2f9e5a] text-white'>
          <Check className='size-4' strokeWidth={3} />
        </span>
        <span className='flex flex-col'>
          <b className='text-xs leading-4 font-bold text-white'>Deployed</b>
          <span className='text-[11px] leading-[14px] text-white/70'>Docker · CI/CD</span>
        </span>
      </motion.div>
    </div>
  );
}

const CARDS: { title: StringKey; text: StringKey; bg: string; Demo: () => React.ReactElement }[] = [
  { title: 'meShopTitle', text: 'meShopText', bg: '#fbe3f7', Demo: Dial },
  { title: 'meWebTitle', text: 'meWebText', bg: '#ddf5e3', Demo: SearchDemo },
  { title: 'meAiTitle', text: 'meAiText', bg: '#d9f3fa', Demo: SwitchDemo },
  { title: 'meContentTitle', text: 'meContentText', bg: '#efe3fb', Demo: DeployDemo },
];

export function Services() {
  const { t } = useLang();
  return (
    <section className='relative bg-white px-5 pb-28'>
      <div className='mx-auto flex max-w-[1280px] flex-col items-center gap-14'>
        <div className='flex flex-col items-center gap-7 text-center'>
          <Eyebrow icon={Layers}>{t('eyServices')}</Eyebrow>
          <RichTitle text={t('meWhatIDo')} className='text-5xl leading-none md:text-[72px]' />
        </div>

        <div className='grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4'>
          {CARDS.map(({ title, text, bg, Demo }, i) => (
            <motion.article
              key={title}
              className='flex flex-col gap-5 rounded-[32px] px-6 pt-7 pb-9 shadow-[inset_0_0_0_1px_rgba(21,18,26,0.035)]'
              style={{ background: bg }}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
            >
              <div className='flex h-[250px] items-center justify-center'>
                <Demo />
              </div>
              <h3 className='m-0 font-display text-[26px] leading-[30px] font-extrabold tracking-[-0.025em] text-ink'>
                {t(title)}
              </h3>
              <p className='m-0 text-[15px] leading-[1.65] text-g700/90'>{t(text)}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
