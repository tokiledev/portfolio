import { Fragment, useLayoutEffect, useRef } from 'react';
import { Bot, Rocket, UserRound, Workflow } from 'lucide-react';

import { parse } from '@/components/ui/rich';
import { Eyebrow } from '@/components/ui/sf';
import { TechLogo } from '@/data/tech-logos';
import { useLang, type StringKey } from '@/i18n';
import { cn } from '@/lib/utils';

// "About me" as Social Fame's "how it works" chat (index.html, #how), with the
// same scroll logic:
//
// Wide screens: the section is 329.5vh tall and its stage pins for ~2.3
// screens. The scroll offset o (0..3000, scaled to a 1307px-tall screen) scrubs
// everything, smoothed with a short lag, so it plays backwards on the way up:
//   toggle 1 fills 0-150, typing dots 150-450, message 1 types 450-1750 (the
//   pink marker follows its words), toggle 2 fills 1850-2300, the camera lifts
//   2100-2700, dots 2 pop 2050-2200, toggle 3 springs 2150-2450, message 2
//   types 2350-2800, my photo pops 2420-2560; glows drift the whole way.
// Phones: no pin. Once the section top passes 88% the chat plays in time
// (430 units a second) and scrolling can push it ahead; the toggles fill with
// their own scroll position. Scrolling back above the section resets it.

const PHOTO = `${import.meta.env.BASE_URL}ahmad-touqeer.jpg`;
const O_END = 2800;

const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const oOut = (t: number) => 1 - Math.pow(1 - t, 3);
const io3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const back = (t: number, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

function Avatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'grid size-[2.4em] shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#ff8f8f,#f088d4_48%,#a59bff)] p-[0.12em] shadow-[0_10px_28px_rgba(124,92,224,0.28)]',
        className,
      )}
    >
      <img src={PHOTO} alt='' className='size-full rounded-full border-[3px] border-white/70 object-cover' />
    </span>
  );
}

/** Speech-bubble tail: two little white circles under the bubble's corner. */
const Tail = () => (
  <>
    <i className='absolute bottom-px -left-[7px] size-[11px] rounded-full bg-white shadow-[0_3px_8px_rgba(91,42,158,0.12)]' />
    <i className='absolute -bottom-[5px] -left-[15px] size-[5px] rounded-full bg-white shadow-[0_2px_5px_rgba(91,42,158,0.14)]' />
  </>
);

/** The three purple typing dots in a bubble. */
const Dots = () =>
  [0, 1, 2].map((d) => (
    <span
      key={d}
      className='size-[0.37em] animate-[hwType_1.2s_ease-in-out_infinite] rounded-full bg-purple'
      style={{ animationDelay: `${d * 0.15}s` }}
    />
  ));

/** The glowing purple caret that glides to the end of the newest word. */
function Caret({ elRef }: { elRef: React.Ref<HTMLSpanElement> }) {
  return (
    <span ref={elRef} aria-hidden='true' className='pointer-events-none absolute top-0 left-0 flex opacity-0'>
      <b className='relative inline-block h-[1.15em] w-[0.11em] animate-pulse rounded-full bg-purple shadow-[0_0_10px_rgba(124,92,224,0.6)] before:absolute before:-top-[0.155em] before:left-1/2 before:-ml-[0.13em] before:size-[0.26em] before:rounded-full before:bg-purple before:shadow-[0_0_0_2px_#fff]' />
    </span>
  );
}

/** Three tool logos stacked in overlapping white circles. */
function LogoStack() {
  const logos = [
    { label: 'n8n', src: 'n8n', bg: '#ffe6e1' },
    { label: 'LangGraph', src: 'https://cdn.simpleicons.org/langgraph/1C3C3C', bg: '#efe3fb' },
    { label: 'Claude', src: 'claude', bg: '#fff0eb' },
  ];
  return (
    <span className='inline-flex align-middle'>
      {logos.map((l, i) => (
        <span
          key={l.label}
          style={{ background: l.bg }}
          className={cn(
            'grid size-[1.22em] place-items-center rounded-full shadow-[0_0_0_0.094em_#fff,0_0.19em_0.44em_rgba(91,42,158,0.18)]',
            i > 0 && '-ml-[0.42em]',
          )}
        >
          <TechLogo label={l.label} src={l.src} className='size-[62%]' />
        </span>
      ))}
    </span>
  );
}

/** A paragraph whose every word (and inline element) is one typed step. */
function Typed({ text, inline = {}, className }: { text: string; inline?: Record<string, React.ReactNode>; className?: string }) {
  return (
    <p data-t className={cn('m-0', className)}>
      {parse(text).map((seg, s) => {
        if (seg.kind === 'slot')
          return (
            <span key={s} data-w className='inline-block align-middle opacity-0'>
              {inline[seg.value]}
            </span>
          );
        const words = seg.value.split(/(\s+)/).map((w, j) =>
          /^\s+$/.test(w) ? (
            <Fragment key={j}> </Fragment>
          ) : w ? (
            <span key={j} data-w className={cn('opacity-0', seg.kind !== 'text' && 'text-ink')}>
              {w}
            </span>
          ) : null,
        );
        if (seg.kind !== 'mark') return <Fragment key={s}>{words}</Fragment>;
        return (
          <span
            key={s}
            data-mk
            className='rounded-[0.25em] px-[0.17em] pb-[0.125em] text-ink [box-decoration-break:clone]'
            style={{
              backgroundImage: 'linear-gradient(180deg,transparent 50%,#f4c8f1 50% 92%,transparent 92%)',
              backgroundRepeat: 'no-repeat',
              backgroundSize: 'calc(var(--mp, 0) * 100%) 100%',
            }}
          >
            {words}
          </span>
        );
      })}
    </p>
  );
}

const LEVELS: { key: StringKey; icon: typeof Bot; fill: string; inner: string; glow: string; label: string; weight?: string }[] =
  [
    {
      key: 'lvl1',
      icon: Workflow,
      fill: 'linear-gradient(#8b7cf0,#6f55e0)',
      inner: 'inset 0 3px 8px rgba(40,16,120,.35), inset 0 -2px 0 rgba(255,255,255,.25)',
      glow: '0 14px 30px -12px rgba(124,92,224,.6)',
      label: '#3b3542',
    },
    {
      key: 'lvl2',
      icon: Bot,
      fill: 'linear-gradient(#ff5f8a,#ff4b2a)',
      inner: 'inset 0 3px 8px rgba(150,20,40,.35), inset 0 -2px 0 rgba(255,255,255,.3)',
      glow: '0 16px 34px -10px rgba(255,66,42,.6)',
      label: '#ff422a',
      weight: 'font-semibold',
    },
    {
      key: 'lvl3',
      icon: Rocket,
      fill: 'linear-gradient(#36d47a,#14a15a)',
      inner: 'inset 0 3px 8px rgba(11,90,48,.35), inset 0 -2px 0 rgba(255,255,255,.3)',
      glow: '0 16px 34px -12px rgba(31,178,106,.6)',
      label: '#199b58',
    },
  ];

/** A tall switch driven by --p (0 empty, 1 full, a bit over 1 on the spring):
 *  it fills from the bottom while the knob rises and the label takes colour. */
function Toggle({
  level,
  elRef,
  trackRef,
}: {
  level: (typeof LEVELS)[number];
  elRef: React.Ref<HTMLDivElement>;
  trackRef?: React.Ref<HTMLDivElement>;
}) {
  const { t } = useLang();
  const Icon = level.icon;
  return (
    <div ref={elRef} className='flex min-w-[calc(112px*var(--t))] flex-col items-center gap-3.5 [--p:0]'>
      <div
        ref={trackRef}
        className='relative h-[calc(220px*var(--t))] w-[calc(100px*var(--t))] rounded-full bg-[linear-gradient(#e6e1ee,#eeebf3)] shadow-[inset_0_3px_8px_rgba(60,40,100,0.16),inset_0_-2px_0_#fff]'
      >
        <span className='absolute inset-0 rounded-full' style={{ boxShadow: level.glow, opacity: 'var(--p)' }} />
        <span
          className='absolute inset-0 rounded-full'
          style={{
            background: level.fill,
            boxShadow: level.inner,
            clipPath: 'inset(max(0%, calc((1 - var(--p)) * 100%)) 0 0 round 999px)',
          }}
        />
        <span
          className='absolute top-[calc(8px*var(--t))] left-[calc(8px*var(--t))] grid size-[calc(84px*var(--t))] place-items-center rounded-full bg-[linear-gradient(160deg,#fff,#ece6f8)] shadow-[0_8px_16px_rgba(40,16,120,0.3)]'
          style={{ transform: 'translateY(calc((1 - var(--p)) * 120px * var(--t)))' }}
        >
          <Icon
            className='size-[42%]'
            style={{ color: level.label, opacity: 'calc(0.6 + 0.4 * min(var(--p), 1))' }}
            strokeWidth={2.2}
          />
        </span>
      </div>
      <span
        className={cn('text-[length:calc(16px*var(--t)+2px)] leading-5 whitespace-nowrap', level.weight ?? 'font-medium')}
        style={{ color: `color-mix(in srgb, ${level.label} calc(min(var(--p), 1) * 100%), #90899a)` }}
      >
        {t(level.key)}
      </span>
    </div>
  );
}

export function ChatIntro() {
  const { t, lang } = useLang();
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const b1 = useRef<HTMLDivElement>(null);
  const b2 = useRef<HTMLDivElement>(null);
  const av2 = useRef<HTMLSpanElement>(null);
  const c1 = useRef<HTMLSpanElement>(null);
  const c2 = useRef<HTMLSpanElement>(null);
  const fav = useRef<HTMLImageElement>(null);
  const ga = useRef<HTMLDivElement>(null);
  const tgsRef = useRef<HTMLDivElement>(null);
  const tr2 = useRef<HTMLDivElement>(null);
  const tg = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    const secEl = sec.current!;
    // every word of each paragraph, and which words each pink marker spans
    const paras = [...secEl.querySelectorAll<HTMLElement>('[data-t]')].map((p) => {
      const w = [...p.querySelectorAll<HTMLElement>('[data-w]')];
      const mk = [...p.querySelectorAll<HTMLElement>('[data-mk]')].map((m) => {
        const inner = [...m.querySelectorAll<HTMLElement>('[data-w]')];
        return { el: m, a: w.indexOf(inner[0]), b: w.indexOf(inner[inner.length - 1]) + 1 };
      });
      return { w, mk };
    });
    const [P1, P2] = paras;
    const car = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];

    const typed = (P: (typeof paras)[number], r: number) => {
      P.w.forEach((w, i) => (w.style.opacity = cl((r - i) / 2.2).toFixed(3)));
      P.mk.forEach((m) => m.el.style.setProperty('--mp', cl((r - m.a) / (m.b - m.a + 1.2)).toFixed(3)));
    };
    const caretAt = (P: (typeof paras)[number], r: number) => {
      const i = Math.min(P.w.length - 1, Math.ceil(r) - 1);
      if (i < 0) return { x: P.w[0].offsetLeft - 2, y: P.w[0].offsetTop + 3 };
      const w = P.w[i];
      return { x: w.offsetLeft + w.offsetWidth + 3, y: w.offsetTop + 3 };
    };

    let ph = innerWidth < 768;
    let o: number | null = null;
    let target = 0;
    let raf = 0;
    let st = 0;
    let pStart: number | null = null;
    let pFloor = 0;
    let tgCur = 0;
    let tgTgt = 0;

    const paint = () => {
      const oo = o ?? 0;
      const s = (a: number, b: number) => cl((oo - a) / (b - a));

      // toggles
      const T = tg.current;
      if (ph) {
        const tv = tgCur * 3.3;
        T.forEach((el, i) => {
          if (!el) return;
          const e = oOut(cl((tv - i * 0.07) / 0.4));
          el.style.transform = `translateY(${(50 * (1 - e)).toFixed(1)}px)`;
          el.style.opacity = e.toFixed(3);
          el.style.setProperty('--p', io3(cl((tv - 0.3 - i * 0.63) / 1.4)).toFixed(4));
        });
        tr2.current!.style.transform = `rotate(${-5 * cl((tv - 1.98) / 0.3)}deg)`;
      } else {
        const p3 = s(2150, 2450);
        [oOut(s(0, 150)), io3(s(1850, 2300)), p3 > 0 ? back(p3, 2.2) : 0].forEach((p, i) => {
          const el = T[i];
          if (!el) return;
          el.style.setProperty('--p', p.toFixed(4));
          el.style.transform = el.style.opacity = '';
        });
        tr2.current!.style.transform = `rotate(${-5 * s(2250, 2350)}deg)`;
      }

      // typing bubble 1, then message 1 word by word
      const sh = s(150, 260);
      const hd = s(350, 450);
      b1.current!.style.opacity = (sh * (1 - hd)).toFixed(3);
      b1.current!.style.visibility = sh > 0 && hd < 1 ? 'inherit' : 'hidden';
      b1.current!.style.transform = `scale(${hd > 0 ? 1 - 0.5 * hd : 0.3 + 0.7 * back(sh)})`;
      const r1 = ((oo - 450) / 1300) * (P1.w.length + 2.2);
      const r2 = ((oo - 2350) / 450) * (P2.w.length + 2.2);
      typed(P1, r1);
      typed(P2, r2);

      // carets glide to the end of the newest word
      c1.current!.style.opacity = (s(400, 450) * (1 - s(2050, 2100))).toFixed(3);
      c2.current!.style.opacity = s(2350, 2380).toFixed(3);
      (
        [
          [c1.current!, caretAt(P1, r1), 0],
          [c2.current!, caretAt(P2, r2), 1],
        ] as const
      ).forEach(([el, t, k]) => {
        const c = car[k];
        c.x += (t.x - c.x) * 0.35;
        c.y += (t.y - c.y) * 0.35;
        el.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;
      });

      // camera lifts the chat so message 2 comes into the pinned stage
      if (ph) cam.current!.style.transform = '';
      else {
        const over = Math.max(0, cam.current!.offsetHeight - stage.current!.clientHeight);
        cam.current!.style.transform = `translateY(${(-36 * oOut(s(1800, 2000)) - over * io3(s(2100, 2700))).toFixed(1)}px)`;
      }

      // bubble 2 and its avatar, then my photo by the toggles
      const sb = s(2050, 2200);
      b2.current!.style.opacity = sb.toFixed(3);
      b2.current!.style.transform = `scale(${0.3 + 0.7 * back(sb)})`;
      av2.current!.style.opacity = sb.toFixed(3);
      const sf = ph ? 1 : s(2420, 2560);
      fav.current!.style.transform = `translateX(${-24 * (1 - sf)}px) rotate(${30 * (1 - sf)}deg) scale(${sf > 0 ? back(sf) : 0})`;

      // the glow drifts from o=-200 to o=3000
      const k = cl((oo + 200) / 3200);
      ga.current!.style.transform = `translate(${50 - 90 * k}px,${90 - 160 * k}px) scale(${0.92 + 0.22 * k})`;
    };

    const settle = () => {
      // let the carets finish gliding
      if (st++ < 20) raf = requestAnimationFrame(tick);
      else st = 0;
    };
    const tick = () => {
      raf = 0;
      if (ph) {
        target = pStart === null ? 0 : Math.min(O_END, Math.max(pFloor, ((performance.now() - pStart) / 1000) * 430));
        o = target;
        tgCur += (tgTgt - tgCur) * 0.1;
        if (Math.abs(tgTgt - tgCur) < 0.001) tgCur = tgTgt;
        paint();
        if ((pStart !== null && o < O_END) || tgCur !== tgTgt) raf = requestAnimationFrame(tick);
        else settle();
        return;
      }
      if (o === null) o = target;
      o += (target - o) * 0.22; // scrubs with a short lag
      if (Math.abs(target - o) < 0.5) o = target;
      paint();
      if (o !== target) raf = requestAnimationFrame(tick);
      else settle();
    };
    const kick = () => {
      st = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onS = () => {
      const r = secEl.getBoundingClientRect();
      const H = innerHeight;
      ph = innerWidth < 768;
      if (ph) {
        if (r.top > H) {
          // back above the section: start over next time
          pStart = null;
          pFloor = 0;
          secEl.removeAttribute('data-in');
        }
        if (r.top < H * 0.88) secEl.setAttribute('data-in', '');
        if (pStart === null && r.top <= H * 0.88) pStart = performance.now();
        if (pStart !== null) pFloor = Math.max(pFloor, cl((H * 0.88 - r.top) / (H * 0.13 + r.height)) * O_END);
        const tr = tgsRef.current!.getBoundingClientRect();
        tgTgt = cl((H - tr.top) / (H + tr.height));
        kick();
        return;
      }
      if (r.top > H || r.bottom < 0) {
        secEl.removeAttribute('data-in');
        return;
      }
      if (r.top < H * 0.9) secEl.setAttribute('data-in', '');
      target = (-r.top * 1307) / H;
      kick();
    };

    // the page scrolls inside its own container, so listen in the capture phase
    document.addEventListener('scroll', onS, { capture: true, passive: true });
    window.addEventListener('resize', onS);
    onS();
    paint();
    document.fonts?.ready.then(kick);
    return () => {
      document.removeEventListener('scroll', onS, { capture: true });
      window.removeEventListener('resize', onS);
      cancelAnimationFrame(raf);
    };
  }, [lang]);

  // the name bubble and first avatar pop in as the section arrives
  const arrive =
    'opacity-0 scale-[.6] transition-[opacity,transform] duration-[400ms,700ms] ease-[ease,cubic-bezier(.34,1.56,.64,1)] group-data-in:scale-100 group-data-in:opacity-100';

  return (
    <section id='about' ref={sec} className='group relative bg-white md:h-[329.5vh]'>
      <div ref={stage} className='relative overflow-hidden md:sticky md:top-0 md:h-screen'>
        {/* One soft pink glow on the right, kept well inside the stage so it
            fades out before the section ends (no cut edge at the bottom) */}
        <div
          ref={ga}
          className='pointer-events-none absolute top-[18%] -right-[200px] h-[480px] w-[620px] bg-[radial-gradient(closest-side,rgba(255,154,210,.3),rgba(255,154,210,.135)_65%,transparent)]'
        />

        <div ref={cam} className='will-change-transform'>
          <div className='relative mx-auto flex max-w-[1190px] flex-col gap-10 px-5 pt-28 pb-[72px] md:px-10 xl:px-0'>
            <Eyebrow icon={UserRound}>{t('eyAbout')}</Eyebrow>

            <div key={lang} className='flex flex-col gap-8 text-[21px] leading-[1.375] text-g500 md:text-[24px] xl:text-[30px]'>
              {/* Message 1: typing dots, then the words */}
              <div className='flex items-start gap-[0.6em]'>
                <Avatar className={cn(arrive, 'delay-700')} />
                <div className='flex min-w-0 flex-1 flex-col gap-[0.47em] pt-[0.67em]'>
                  <p
                    className={cn(
                      arrive,
                      'relative m-0 origin-bottom-left self-start rounded-full bg-[linear-gradient(135deg,#fff,#f5f2fb)] py-[7px] pr-3.5 pl-3 text-sm leading-[17.5px] font-medium text-ink shadow-[inset_0_0_0_1px_rgba(255,255,255,0.9),0_10px_24px_-10px_rgba(124,92,224,0.3)] delay-[850ms]',
                    )}
                  >
                    <Tail />
                    Ahmad Touqeer
                  </p>
                  <div className='relative max-w-[640px]'>
                    <div
                      ref={b1}
                      className='invisible absolute top-0 left-0 flex origin-bottom-left items-center gap-[0.27em] rounded-[0.93em] bg-[linear-gradient(135deg,#fff,#f7f2fd)] px-[0.93em] py-[0.8em] opacity-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.9),0_18px_40px_-14px_rgba(124,92,224,0.22)]'
                    >
                      <Dots />
                    </div>
                    <Typed text={t('chat1')} />
                    <Caret elRef={c1} />
                  </div>
                </div>
              </div>

              {/* The three levels, filling one by one, and my photo */}
              <div
                ref={tgsRef}
                className='flex items-end justify-end gap-6 pt-1.5 [--t:0.54] sm:[--t:0.64] xl:gap-10 xl:pt-0 xl:[--t:1]'
              >
                <div className='flex items-end gap-[calc(22px*var(--t))]'>
                  {LEVELS.map((level, i) => (
                    <Toggle
                      key={level.key}
                      level={level}
                      elRef={(el) => {
                        tg.current[i] = el;
                      }}
                      trackRef={i === 1 ? tr2 : undefined}
                    />
                  ))}
                </div>
                <img
                  ref={fav}
                  src={PHOTO}
                  alt=''
                  style={{ transform: 'scale(0)' }}
                  className='size-[50px] shrink-0 rounded-full object-cover shadow-[0_10px_28px_rgba(91,42,158,0.2),0_0_0_3px_#fff] xl:size-[72px]'
                />
              </div>

              {/* Message 2: an avatar with typing dots, then the words */}
              <div className='flex items-end gap-[0.6em]' aria-hidden='true'>
                <span ref={av2} className='opacity-0'>
                  <Avatar />
                </span>
                <div
                  ref={b2}
                  className='relative flex origin-bottom-left items-center gap-[0.27em] rounded-[0.93em] bg-[linear-gradient(135deg,#fff,#f7f2fd)] px-[0.93em] py-[0.8em] opacity-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.9),0_18px_40px_-14px_rgba(124,92,224,0.22)]'
                >
                  <Tail />
                  <Dots />
                </div>
              </div>
              <div className='pl-[2.4em]'>
                <div className='relative max-w-[640px]'>
                  <Typed text={t('chat2')} inline={{ stack: <LogoStack /> }} />
                  <Caret elRef={c2} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
