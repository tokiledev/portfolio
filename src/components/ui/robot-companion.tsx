import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { motion, useScroll, useTransform, useVelocity } from 'framer-motion';

import { Robot } from '@/components/ui/robot-hero';
import { ROBOT_SPOT_ID } from '@/sections/Hero';

// The robot on wide screens: a fixed layer that starts big at the top right
// of the hero, then glides down into the bottom-right corner as the page
// scrolls and stays there, nodding and leaning with the scroll speed.
// The layer ignores clicks; the robot tracks the cursor over the window.

type Box = { x: number; y: number; w: number; h: number; vw: number; vh: number };

/** Size of the box in the corner, and its margin, in px. */
const END = 340;
const MARGIN = 12;

const ease = (p: number) => 1 - Math.pow(1 - p, 3);

export function RobotCompanion({ scroller }: { scroller: RefObject<HTMLDivElement | null> }) {
  const { scrollY } = useScroll({ container: scroller });
  const velocity = useVelocity(scrollY);
  const [box, setBox] = useState<Box | null>(null);
  const boxRef = useRef<Box | null>(null);

  // Where the hero's robot spot sits on the page (its scroll-0 place).
  useLayoutEffect(() => {
    const measure = () => {
      const el = document.getElementById(ROBOT_SPOT_ID);
      const sc = scroller.current;
      if (!el || !sc) return;
      const r = el.getBoundingClientRect();
      const next = { x: r.left, y: r.top + sc.scrollTop, w: r.width, h: r.height, vw: window.innerWidth, vh: window.innerHeight };
      boxRef.current = next;
      setBox(next);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [scroller]);

  // 0 at the top of the page, 1 once a screen and a bit has scrolled by.
  const progress = (s: number, b: Box) => ease(Math.min(1, Math.max(0, s / (b.vh * 0.9))));

  const scale = useTransform(scrollY, (s) => {
    const b = boxRef.current;
    return b ? 1 + (END / b.w - 1) * progress(s, b) : 1;
  });
  const x = useTransform(scrollY, (s) => {
    const b = boxRef.current;
    return b ? (b.vw - MARGIN - END - b.x) * progress(s, b) : 0;
  });
  const y = useTransform(scrollY, (s) => {
    const b = boxRef.current;
    return b ? (b.vh - MARGIN - b.h * (END / b.w) - b.y) * progress(s, b) : 0;
  });

  if (!box) return null;

  return (
    <motion.div
      aria-hidden='true'
      className='pointer-events-none fixed z-40 origin-top-left'
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, x, y, scale }}
    >
      <Robot size={2.6} velocity={velocity} />
    </motion.div>
  );
}
