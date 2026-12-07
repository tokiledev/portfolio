import { useMemo, useRef } from 'react';
import { useInView } from 'framer-motion';
import qrcode from 'qrcode-generator';

import { cn } from '@/lib/utils';

// A QR code drawn by hand in the brand's look: round dots in a violet, pink
// and orange gradient, rounded corner markers, my photo in the middle (the
// code uses the highest error correction, so the photo doesn't stop it from
// scanning). When it scrolls into view the dots pop in from the centre
// outwards; a soft scan line sweeps over it after that.

export function FancyQr({ value, photo, className }: { value: string; photo?: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const shown = useInView(ref, { amount: 0.4 });

  const { n, dots } = useMemo(() => {
    const qr = qrcode(0, 'H');
    qr.addData(value);
    qr.make();
    const n = qr.getModuleCount();
    const c = (n - 1) / 2;
    // half-width of the photo's clear square: just enough for the photo circle,
    // so as few modules as possible are lost (error correction H covers them)
    const hole = photo ? Math.ceil(n * 0.13) : -1;
    const inFinder = (r: number, k: number) => (r < 7 && k < 7) || (r < 7 && k >= n - 7) || (r >= n - 7 && k < 7);
    const dots: { x: number; y: number; d: number }[] = [];
    for (let r = 0; r < n; r++)
      for (let k = 0; k < n; k++) {
        if (!qr.isDark(r, k) || inFinder(r, k)) continue;
        if (Math.abs(r - c) <= hole && Math.abs(k - c) <= hole) continue;
        dots.push({ x: k, y: r, d: Math.hypot(r - c, k - c) });
      }
    return { n, dots };
  }, [value, photo]);

  const M = 2; // quiet margin, in modules
  const size = n + M * 2;
  const finders = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];
  const max = Math.hypot(n / 2, n / 2);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${size} ${size}`}
      role='img'
      aria-label='QR code'
      className={cn('block', className)}
      data-on={shown || undefined}
    >
      <defs>
        {/* one gradient across the whole code, not one per dot */}
        <linearGradient id='qr-ink' gradientUnits='userSpaceOnUse' x1='0' y1='0' x2={size} y2={size}>
          <stop offset='0' stopColor='#7c5ce0' />
          <stop offset='0.55' stopColor='#ff5f8a' />
          <stop offset='1' stopColor='#ff422a' />
        </linearGradient>
        <clipPath id='qr-photo'>
          <circle cx={size / 2} cy={size / 2} r={n * 0.13} />
        </clipPath>
      </defs>

      <g fill='url(#qr-ink)' transform={`translate(${M} ${M})`}>
        {/* the data dots, popping in from the centre */}
        {dots.map((p, i) => (
          <circle
            key={i}
            cx={p.x + 0.5}
            cy={p.y + 0.5}
            r={0.43}
            className='qr-dot'
            style={{ animationDelay: `${(p.d / max) * 700}ms` }}
          />
        ))}
        {/* the three corner markers */}
        {finders.map(([x, y]) => (
          <g key={`${x}-${y}`} className='qr-eye'>
            <path
              fillRule='evenodd'
              d={`M${x + 2.2} ${y}h2.6a2.2 2.2 0 0 1 2.2 2.2v2.6a2.2 2.2 0 0 1-2.2 2.2h-2.6a2.2 2.2 0 0 1-2.2-2.2v-2.6a2.2 2.2 0 0 1 2.2-2.2z
                 M${x + 2.4} ${y + 1}h2.2a1.4 1.4 0 0 1 1.4 1.4v2.2a1.4 1.4 0 0 1-1.4 1.4h-2.2a1.4 1.4 0 0 1-1.4-1.4v-2.2a1.4 1.4 0 0 1 1.4-1.4z`}
            />
            <rect x={x + 2} y={y + 2} width={3} height={3} rx={1.1} />
          </g>
        ))}
      </g>

      {photo && (
        <g className='qr-eye'>
          <circle cx={size / 2} cy={size / 2} r={n * 0.13 + 0.7} fill='#fff' />
          <image
            href={photo}
            x={size / 2 - n * 0.13}
            y={size / 2 - n * 0.13}
            width={n * 0.26}
            height={n * 0.26}
            clipPath='url(#qr-photo)'
            preserveAspectRatio='xMidYMid slice'
          />
          <circle cx={size / 2} cy={size / 2} r={n * 0.13 + 0.35} fill='none' stroke='url(#qr-ink)' strokeWidth={0.5} />
        </g>
      )}
    </svg>
  );
}
