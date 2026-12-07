import { useLayoutEffect, useRef, useState } from 'react';

import { CATEGORIES } from '@/data/skills';
import { TechLogo } from '@/data/tech-logos';

// The orange band from Social Fame's "why" section (home-parts.js): one pill,
// clipped to the circle at one end, that unclips along its length; the avatar
// springs in when the band shows, and an orange glow stretches behind it.
//
// Here it plays by itself once the page has loaded, no scrolling: the band
// appears at my photo, then opens in one smooth move (top to bottom when
// upright, left to right when lying down); each tool pops in as the edge
// passes it.

const PHOTO = `${import.meta.env.BASE_URL}ahmad-touqeer.jpg`;
const GLOW = 'radial-gradient(closest-side,rgba(255,106,77,.95),rgba(255,106,77,.35) 55%,rgba(255,106,77,0))';

// The best of my full-stack tools, in one line (the full list is in the
// Stack section).
const PILL = ['Python', 'TypeScript', 'React', 'Next.js', 'Node.js', 'FastAPI', 'PostgreSQL', 'Supabase', 'Docker', 'AWS'];
const ALL = CATEGORIES.flatMap((c) => c.items);
const TOOLS = PILL.map((label) => ALL.find((t) => t.label === label)).filter((t) => t !== undefined);

const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** len: along the pill; thick: across it. */
type Geo = { len: number; thick: number; icon: number; gap: number };

function layout(vertical: boolean, room: number): Geo {
  const n = TOOLS.length;
  const tail = (thick: number) => thick * 0.25; // the round end stays clear
  if (vertical) {
    const thick = 104;
    const icon = 52;
    const gap = 8;
    return { len: thick + gap + n * icon + (n - 1) * gap + tail(thick), thick, icon, gap };
  }
  // lying down: one row if the logos stay a good size, else two
  const thick = room >= 700 ? 120 : 96;
  const gap = Math.round(thick * 0.08);
  const fit = (rows: number) => {
    const per = Math.ceil(n / rows);
    const area = room - thick - gap - tail(thick);
    return Math.floor(Math.min(thick * (rows === 1 ? 0.5 : 0.34), (area - gap * (per - 1)) / per));
  };
  const rows = fit(1) >= thick * 0.34 ? 1 : 2;
  const icon = fit(rows);
  const per = Math.ceil(n / rows);
  const len = Math.min(room, thick + gap + per * icon + (per - 1) * gap + tail(thick));
  return { len, thick, icon, gap };
}

export function ToolPill({ vertical = false }: { vertical?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const avL = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const bornRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current;
      if (el) setGeo(layout(vertical, el.clientWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [vertical]);

  // The clock starts once the page has loaded (my photo and the logos are in),
  // so nothing pops in empty; 2.5s at most on a slow connection.
  useLayoutEffect(() => {
    const go = () => {
      bornRef.current ??= performance.now();
    };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    const late = window.setTimeout(go, 2500);
    return () => {
      window.removeEventListener('load', go);
      window.clearTimeout(late);
    };
  }, []);

  // The opening, on that clock.
  useLayoutEffect(() => {
    if (!geo) return;
    const { len, thick, gap } = geo;
    let raf = 0;

    const paint = () => {
      raf = 0;
      const born = bornRef.current;
      const t = born === null ? -1 : performance.now() - born; // -1: still loading
      // my photo shows at 0.15s; then one smooth opening from 0.35s over 1.1s
      // (ease in-out, no stop on the way)
      const shown = t > 150;
      const P = eio(cl((t - 350) / 1100));

      const open = len - thick; // how far the far edge travels
      const cut = (open * (1 - P)).toFixed(1);
      band.current!.style.opacity = shown ? '1' : '0';
      band.current!.style.clipPath = vertical ? `inset(0 0 ${cut}px 0 round 999px)` : `inset(0 ${cut}px 0 0 round 999px)`;

      const grow = (1 + 0.65 * P).toFixed(3);
      glow.current!.style.opacity = (shown ? 0.27 + 0.18 * P : 0).toFixed(3);
      glow.current!.style.transform = vertical ? `scale(1,${grow})` : `scale(${grow},1)`;

      avL.current!.classList.toggle('on', shown);

      // tools: each pops in as the edge passes its middle
      const edge = thick + open * P;
      const start = thick + gap; // where the list begins
      list.current!.querySelectorAll<HTMLElement>('[data-tool]').forEach((el) => {
        const mid = start + (vertical ? el.offsetTop + el.offsetHeight / 2 : el.offsetLeft + el.offsetWidth / 2);
        el.classList.toggle('on', mid < edge - 8);
      });

      if (P < 1) raf = requestAnimationFrame(paint);
    };
    paint();
    return () => cancelAnimationFrame(raf);
  }, [geo, vertical]);

  const { len = 0, thick = 0, icon = 0, gap = 0 } = geo ?? {};
  const av = thick * (154 / 195);
  const inset = (thick - av) / 2;
  const area = Math.max(0, len - thick - gap - thick * 0.25);

  return (
    <div ref={wrap} className={vertical ? '' : 'flex justify-center px-5'}>
      <div className='relative' style={vertical ? { width: thick, height: len } : { width: len, height: thick }}>
        {/* glow behind */}
        <div
          ref={glow}
          aria-hidden='true'
          className={
            vertical
              ? 'pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 opacity-0 blur-[24px]'
              : 'pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 opacity-0 blur-[24px]'
          }
          style={
            vertical
              ? { width: thick * 1.7, height: len * 0.83, marginTop: -len * 0.08, transformOrigin: '50% 20%', background: GLOW }
              : { width: len * 0.83, height: thick * 1.7, marginLeft: -len * 0.08, transformOrigin: '20% 50%', background: GLOW }
          }
        />

        {/* the band, with the tools inside */}
        <div
          ref={band}
          className='absolute inset-0 rounded-full opacity-0 shadow-[inset_0_2px_0_rgba(255,255,255,.22),0_24px_70px_rgba(255,106,77,.3)]'
          style={{
            background: `linear-gradient(${vertical ? '208.65deg' : '118.65deg'},#ff3800 5.43%,#ff3a04 39.69%,#ff6448 62.25%)`,
          }}
        >
          <ul
            ref={list}
            aria-label='Tools I use'
            className={
              vertical
                ? 'absolute left-1/2 m-0 flex -translate-x-1/2 list-none flex-col items-center p-0'
                : 'absolute top-1/2 m-0 flex -translate-y-1/2 list-none flex-wrap content-center justify-center p-0'
            }
            style={vertical ? { top: thick + gap, height: area, gap } : { left: thick + gap, width: area, gap }}
          >
            {TOOLS.map((tool) => (
              <li
                key={tool.label}
                data-tool
                title={tool.label}
                className='grid shrink-0 scale-50 place-items-center rounded-full bg-white opacity-0 shadow-[0_6px_14px_-6px_rgba(120,20,10,.45)] transition-[opacity,transform] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] [&.on]:scale-100 [&.on]:opacity-100'
                style={{ width: icon, height: icon }}
              >
                <TechLogo {...tool} className='size-[60%]' />
              </li>
            ))}
          </ul>
        </div>

        {/* my photo at the start of the pill */}
        <div
          ref={avL}
          className='absolute scale-0 transition-transform duration-300 ease-[cubic-bezier(.4,0,1,1)] [&.on]:scale-100 [&.on]:duration-600 [&.on]:ease-[cubic-bezier(.34,1.7,.64,1)]'
          style={{ left: inset, top: inset, width: av, height: av }}
        >
          <img
            src={PHOTO}
            alt='Ahmad Touqeer'
            className='block size-full rounded-full border-4 border-white object-cover shadow-[0_12px_30px_rgba(120,20,10,.35)]'
          />
        </div>
      </div>
    </div>
  );
}
