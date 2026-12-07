import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Clock, Mail, Sparkles } from 'lucide-react';

import { BtnText, Eyebrow, MaskTitle, sfButton, TONE_BG } from '@/components/ui/sf';
import { useLang, type StringKey } from '@/i18n';
import { cn } from '@/lib/utils';

// Book a call with no booking tool: the visitor picks a topic, a day, a time
// (in Paris time, also shown in their own) and a length, and the choices fill
// a ticket. "Send the invite" opens Google Calendar with the event filled in
// and me as a guest; saving it makes Google email me the invitation. "Email
// it instead" opens their mail app with the same details addressed to me.

const EMAIL = 'ahmadtouqeer1995@gmail.com';
const SLOTS = ['10:00', '11:30', '14:00', '15:30', '17:00']; // Paris time
const LENGTHS = [15, 30];
const TOPICS: StringKey[] = ['bkT1', 'bkT2', 'bkT3', 'bkT4'];
const EASE = [0.22, 1, 0.36, 1] as const;

/** The instant at a Paris wall-clock time on a date (handles summer time). */
function parisInstant(y: number, m: number, d: number, hh: number, mm: number) {
  const guess = Date.UTC(y, m, d, hh, mm);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Paris',
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(new Date(guess));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const wall = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return new Date(guess - (wall - guess));
}

/** The next ten weekdays, starting tomorrow. */
function nextWeekdays(count = 10) {
  const days: Date[] = [];
  const d = new Date();
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d));
  }
  return days;
}

/** 20261208T090000Z, the format Google Calendar links use. */
const gcal = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

function Step({ n, label, children }: { n: number; label: string; children: React.ReactNode }) {
  return (
    <div className='flex flex-col gap-3'>
      <p className='flex items-center gap-2.5 text-sm font-semibold text-ink'>
        <span className='grid size-6 place-items-center rounded-full bg-ink text-[11px] text-white'>{n}</span>
        {label}
      </p>
      {children}
    </div>
  );
}

function Choice({
  on,
  onClick,
  children,
  className,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type='button'
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-2xl border px-4 py-2.5 text-sm font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:scale-95',
        on
          ? 'border-ink bg-ink text-white shadow-[0_8px_20px_-10px_rgba(21,18,26,0.6)]'
          : 'border-g200 bg-white text-g700 hover:-translate-y-0.5 hover:border-g300 hover:text-ink',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function BookCall() {
  const { t, lang } = useLang();
  const days = useMemo(() => nextWeekdays(), []);
  const [topic, setTopic] = useState<StringKey>('bkT1');
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [len, setLen] = useState(30);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');

  const locale = { en: 'en-GB', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', de: 'de-DE' }[lang];
  const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const awayFromParis = here !== 'Europe/Paris';

  const d = days[day];
  const start = slot ? parisInstant(d.getFullYear(), d.getMonth(), d.getDate(), +slot.slice(0, 2), +slot.slice(3)) : null;
  const end = start ? new Date(start.getTime() + len * 60000) : null;
  const fmtTime = (x: Date, tz?: string) => x.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone: tz });
  const dayLong = d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });

  // What the invite and the email say
  const subject = `${t('bkTicket')}: ${t(topic)}${name ? ` (${name})` : ''}`;
  const body = [
    t(topic),
    start && `${dayLong}, ${fmtTime(start, 'Europe/Paris')} (${t('bkParis')}), ${len} min`,
    name && `${t('bkName')}: ${name}`,
    note && `${note}`,
  ]
    .filter(Boolean)
    .join('\n');
  const calendarUrl =
    start && end
      ? `https://calendar.google.com/calendar/render?${new URLSearchParams({
          action: 'TEMPLATE',
          text: subject,
          dates: `${gcal(start)}/${gcal(end)}`,
          details: body,
          add: EMAIL,
          ctz: 'Europe/Paris',
        })}`
      : undefined;
  const mailUrl = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className='mx-auto mt-6 grid max-w-[1240px] grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]'>
      {/* The choices */}
      <div className='flex min-w-0 flex-col gap-8 rounded-[40px] bg-white p-6 shadow-[0_24px_60px_-28px_rgba(21,18,26,0.25),0_0_0_1px_rgba(21,18,26,0.05)] md:p-10'>
        <div className='flex flex-col items-start gap-4'>
          <Eyebrow icon={CalendarDays}>{t('bkEyebrow')}</Eyebrow>
          <MaskTitle as='h2' text={t('bkTitle')} className='text-4xl leading-none md:text-5xl' />
          <p className='max-w-[520px] text-[15px] leading-[1.6] text-g600'>{t('bkSub')}</p>
        </div>

        <Step n={1} label={t('bkTopic')}>
          <div className='flex flex-wrap gap-2'>
            {TOPICS.map((k) => (
              <Choice key={k} on={topic === k} onClick={() => setTopic(k)}>
                {t(k)}
              </Choice>
            ))}
          </div>
        </Step>

        <Step n={2} label={t('bkDay')}>
          <div className='-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:-mx-10 md:px-10'>
            {days.map((x, i) => (
              <Choice
                key={i}
                on={day === i}
                onClick={() => setDay(i)}
                className='flex w-[68px] flex-col items-center gap-0.5 py-3'
              >
                <span className='text-[11px] tracking-[0.04em] uppercase opacity-70'>
                  {x.toLocaleDateString(locale, { weekday: 'short' })}
                </span>
                <span className='font-display text-xl font-bold'>{x.getDate()}</span>
                <span className='text-[11px] opacity-70'>{x.toLocaleDateString(locale, { month: 'short' })}</span>
              </Choice>
            ))}
          </div>
        </Step>

        <Step n={3} label={`${t('bkTime')} (${t('bkParis')})`}>
          <div className='flex flex-wrap gap-2'>
            {SLOTS.map((s) => (
              <Choice key={s} on={slot === s} onClick={() => setSlot(s)} className='tabular-nums'>
                {s}
              </Choice>
            ))}
            <span className='mx-1 hidden h-10 w-px bg-g200 sm:block' />
            {LENGTHS.map((m) => (
              <Choice key={m} on={len === m} onClick={() => setLen(m)}>
                {m} min
              </Choice>
            ))}
          </div>
        </Step>

        <Step n={4} label={t('bkName')}>
          <div className='grid gap-2 sm:grid-cols-[1fr_1.4fr]'>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('bkName')}
              autoComplete='name'
              className='h-12 rounded-2xl border border-g200 bg-g50 px-4 text-[15px] text-ink outline-none placeholder:text-g500 focus:border-ink focus:bg-white'
            />
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('bkNote')}
              className='h-12 rounded-2xl border border-g200 bg-g50 px-4 text-[15px] text-ink outline-none placeholder:text-g500 focus:border-ink focus:bg-white'
            />
          </div>
        </Step>
      </div>

      {/* The ticket */}
      <div
        className='relative flex flex-col overflow-hidden rounded-[40px] lg:sticky lg:top-24 lg:h-fit'
        style={{ background: TONE_BG.pu }}
      >
        <div className='flex flex-col gap-6 p-7 md:p-9'>
          <div className='flex items-center justify-between'>
            <span className='text-[11px] font-semibold tracking-[0.12em] text-g600 uppercase'>{t('bkTicket')}</span>
            <span className='flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink'>
              <Sparkles className='size-3.5 text-brand' />
              {t(topic)}
            </span>
          </div>

          <AnimatePresence mode='wait' initial={false}>
            <motion.div
              key={`${day}-${slot}-${len}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE }}
              className='flex flex-col gap-2'
            >
              <p className='font-display text-[32px] leading-[1.05] font-extrabold tracking-[-0.035em] text-ink first-letter:uppercase md:text-[40px]'>
                {dayLong}
              </p>
              <p className='flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-g700'>
                <Clock className='size-4 text-brand' />
                {start && end ? (
                  <>
                    <b className='font-semibold text-ink tabular-nums'>
                      {fmtTime(start, 'Europe/Paris')} – {fmtTime(end, 'Europe/Paris')}
                    </b>
                    {t('bkParis')}
                    {awayFromParis && (
                      <span className='text-g500 tabular-nums'>
                        · {fmtTime(start)} {t('bkYour')}
                      </span>
                    )}
                  </>
                ) : (
                  t('bkPick')
                )}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* the perforation between the ticket and its stub */}
        <div aria-hidden='true' className='relative h-6'>
          <span className='absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-white' />
          <span className='absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-white' />
          <span className='absolute inset-x-6 top-1/2 border-t-2 border-dashed border-white' />
        </div>

        <div className='flex flex-col gap-3 p-7 md:p-9'>
          <a
            href={calendarUrl}
            target='_blank'
            rel='noopener noreferrer'
            aria-disabled={!calendarUrl}
            onClick={(e) => !calendarUrl && e.preventDefault()}
            {...sfButton('brand', 'md', cn('w-full', !calendarUrl && 'pointer-events-none opacity-40'))}
          >
            <CalendarDays />
            <BtnText text={t('bkSend')} />
            <ArrowUpRight />
          </a>
          <a
            href={start ? mailUrl : undefined}
            aria-disabled={!start}
            {...sfButton('white', 'md', cn('w-full', !start && 'pointer-events-none opacity-40'))}
          >
            <Mail />
            <BtnText text={t('bkMail')} />
          </a>
          <p className='mt-1 text-center text-[13px] leading-snug text-g600'>{t('bkHow')}</p>
        </div>
      </div>
    </div>
  );
}
