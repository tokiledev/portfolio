import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import FluidCursor from '@/components/FluidCursor';
import { RobotCompanion } from '@/components/ui/robot-companion';
import { SECTIONS, SiteFooter, SiteNav } from '@/components/ui/site';
import { PROJECT_GROUPS } from '@/data/projects';
import { HOME_META } from '@/data/seo';
import { usePageMeta } from '@/i18n';
import { ChatIntro } from '@/sections/ChatIntro';
import { Contact } from '@/sections/Contact';
import { DarkStatement } from '@/sections/DarkStatement';
import { Experience } from '@/sections/Experience';
import { Hero } from '@/sections/Hero';
import { Services } from '@/sections/Services';
import { Stack } from '@/sections/Stack';
import { StatsRing } from '@/sections/StatsRing';
import { Work } from '@/sections/Work';

// The whole site on one long page, built from Social Fame sections. The fluid
// cursor sits behind it and shows through the transparent hero; every later
// section has its own background. Menu links are /#<section>, and
// /#work-<group> opens the work section on that group.

/** The fluid cursor and the 3D robot, switched off for now: set to true to bring both back. */
const SHOW_CURSOR_AND_ROBOT = false;

/** True on wide screens (lg and up), where the robot rides down with the scroll. */
function useWide() {
  const query = '(min-width: 1024px)';
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

function Home() {
  usePageMeta(HOME_META.title, HOME_META.description);

  const { hash } = useLocation();
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('top');
  const [group, setGroup] = useState(PROJECT_GROUPS[0].slug);
  const wide = useWide();

  // Follow the hash: /#work-<slug> picks a group, then scroll to the section.
  useEffect(() => {
    const id = hash.slice(1);
    if (!id) return;
    let target = id;
    if (id.startsWith('work-')) {
      const slug = id.slice(5);
      if (PROJECT_GROUPS.some((g) => g.slug === slug)) setGroup(slug);
      target = 'work';
    }
    const frame = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  // Highlight the menu item of the section in the middle of the screen.
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { root, rootMargin: '-45% 0px -50% 0px' },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return (
    <div className='relative h-full w-full bg-white'>
      {SHOW_CURSOR_AND_ROBOT && <FluidCursor />}
      <SiteNav active={active} />

      <div
        ref={scroller}
        className='absolute inset-0 z-10 overflow-x-hidden overflow-y-auto scroll-smooth [&_section]:scroll-mt-16'
      >
        <Hero robot={SHOW_CURSOR_AND_ROBOT && !wide} />
        <ChatIntro />
        <Services />
        <DarkStatement />
        <StatsRing />
        <Work group={group} onGroup={setGroup} />
        <Stack />
        <Experience />
        <Contact />
        <SiteFooter />
      </div>

      {SHOW_CURSOR_AND_ROBOT && wide && <RobotCompanion scroller={scroller} />}
    </div>
  );
}

export default Home;
