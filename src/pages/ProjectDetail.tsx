import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Monitor, MousePointer2 } from 'lucide-react';

import { hostOf, MacWindow } from '@/components/ui/mac-window';
import { BackPill, Badge, BtnText, Eyebrow, MaskTitle, sfButton, TONE_BG, TONES, type Tone } from '@/components/ui/sf';
import { SiteFooter, SiteNav, TechMarquee } from '@/components/ui/site';
import { techLogos } from '@/data/tech-logos';
import { useLang, usePageMeta } from '@/i18n';
import { groupOf, PROJECT_GROUPS, useProjects, type Project } from '@/data/projects';
import { caseStudyMeta } from '@/data/seo';
import { cn } from '@/lib/utils';

// Case-study page, one calm column in the Social Fame look:
// 1. cover    → back pill, badge, the title rising out of its masks, one line
//               on what the product is, a row of facts and the live link
// 2. hero     → the site's first screen in a macOS window that tilts up and
//               settles as you scroll (scrubbed, so it reverses too)
// 3. tools    → the project's tools drifting in a marquee
// 4. story    → numbered pastel cards: challenge, how it's built, stack, results
// 5. scroll   → the full-page screenshot in a window that scrolls the site
//               from top to bottom while the section is pinned
// 7. more     → any other screens, two by two
// 8. next     → a large card that leads to the next project
// Every reveal runs again on the way back up.

const EASE = [0.22, 1, 0.36, 1] as const;

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, margin: '0px 0px -12% 0px' },
  transition: { duration: 0.9, ease: EASE, delay },
});

type Size = { w: number; h: number };

/** Natural size of every picture, so each one goes to the section it suits. */
function useSizes(urls: string[]) {
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const key = urls.join('|');
  useEffect(() => {
    let live = true;
    for (const url of urls) {
      const img = new Image();
      img.onload = () => live && setSizes((s) => ({ ...s, [url]: { w: img.naturalWidth, h: img.naturalHeight } }));
      img.src = url;
    }
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return sizes;
}

/** "Frontend: the pages…" → a label and its text (labels stay short). */
function splitLabel(text: string) {
  const i = text.indexOf(': ');
  return i > 0 && i < 24 ? { label: text.slice(0, i), body: text.slice(i + 2) } : { label: null, body: text };
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className='flex flex-col gap-1.5 py-5 md:px-6 md:first:pl-0'>
      <dt className='text-[11px] font-semibold tracking-[0.06em] text-g500 uppercase'>{label}</dt>
      <dd className='text-[15px] leading-snug font-medium text-ink'>{children}</dd>
    </div>
  );
}

/** The site's first screen, tilting up out of the page as it scrolls in. */
function HeroShot({ project, scroller }: { project: Project; scroller: React.RefObject<HTMLDivElement> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scroller, target: ref, offset: ['start end', 'center 0.55'] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const rotateX = useTransform(p, [0, 1], [22, 0]);
  const scale = useTransform(p, [0, 1], [0.88, 1]);
  const y = useTransform(p, [0, 1], [60, 0]);
  return (
    <div ref={ref} className='mx-auto w-full max-w-[1240px] px-5 [perspective:1600px] md:px-6'>
      <motion.div style={{ rotateX, scale, y, transformOrigin: '50% 100%' }}>
        <MacWindow host={hostOf(project)} bodyClassName='aspect-[16/10]'>
          <img
            src={project.image}
            alt={project.title}
            draggable={false}
            className={cn(
              'absolute inset-0 size-full select-none',
              project.fit === 'contain' ? 'object-contain' : 'object-cover object-top',
            )}
          />
        </MacWindow>
      </motion.div>
    </div>
  );
}

/** The whole page in a window: the section pins and the window scrolls the
 *  screenshot from the top of the site to its footer. */
function ScrollShot({
  project,
  src,
  size,
  scroller,
}: {
  project: Project;
  src: string;
  size: Size;
  scroller: React.RefObject<HTMLDivElement>;
}) {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ container: scroller, target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.5 });
  // The window is 16:10; the picture is as wide as the window, so it can move
  // up by the part of its own height that doesn't fit.
  const travel = Math.max(0, 1 - 10 / 16 / (size.h / size.w)) * 100;
  const y = useTransform(p, (v) => `${-v * travel}%`);
  // longer pages get a longer pinned stretch, within reason
  const vh = Math.min(420, Math.max(220, (size.h / size.w) * 45));
  return (
    <section ref={ref} className='relative bg-white' style={{ height: `${vh}vh` }}>
      <div className='sticky top-0 flex h-screen flex-col items-center justify-center gap-7 px-5 pt-16 md:px-6'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <Eyebrow icon={Monitor}>{t('cfScroll')}</Eyebrow>
          <p className='flex max-w-[620px] items-center gap-2 text-[15px] text-g600'>
            <MousePointer2 className='size-4 shrink-0 text-brand' />
            {t('cfScrollHint')}
          </p>
        </div>
        <div className='flex w-full max-w-[min(1060px,calc((100svh-260px)*1.6))] items-stretch gap-4'>
          <MacWindow host={hostOf(project)} bodyClassName='aspect-[16/10]'>
            <motion.img
              src={src}
              alt={`${project.title} — ${t('cfScroll')}`}
              draggable={false}
              style={{ y }}
              className='absolute inset-x-0 top-0 block h-auto w-full select-none'
            />
          </MacWindow>
          <Progress p={p} />
        </div>
      </div>
    </section>
  );
}

/** A thin rail beside the window that fills as the page scrolls. */
function Progress({ p }: { p: MotionValue<number> }) {
  const scaleY = useTransform(p, [0, 1], [0.04, 1]);
  return (
    <div aria-hidden='true' className='relative hidden w-1.5 shrink-0 overflow-hidden rounded-full bg-g100 md:block'>
      <motion.i className='absolute inset-0 origin-top rounded-full bg-brand' style={{ scaleY }} />
    </div>
  );
}

/** One numbered story card on a pastel tone. */
function StoryCard({ n, tone, title, children }: { n: number; tone: Tone; title: string; children: React.ReactNode }) {
  return (
    <motion.article
      {...reveal()}
      className='grid gap-6 rounded-[32px] p-7 md:grid-cols-[120px_1fr] md:gap-10 md:rounded-[40px] md:p-10'
      style={{ background: TONE_BG[tone] }}
    >
      <div className='flex items-start justify-between md:flex-col md:justify-start md:gap-4'>
        <span className='font-display text-[56px] leading-none font-extrabold tracking-[-0.04em] text-ink/90 md:text-[72px]'>
          {String(n).padStart(2, '0')}
        </span>
        <Badge tone={tone}>{title}</Badge>
      </div>
      <div className='flex flex-col gap-3'>{children}</div>
    </motion.article>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((text, i) => {
        const { label, body } = splitLabel(text);
        return label ? (
          <div key={i} className='rounded-2xl bg-white/75 px-5 py-4'>
            <p className='font-display text-[17px] leading-tight font-bold tracking-[-0.02em] text-ink'>{label}</p>
            <p className='mt-1 text-[15px] leading-relaxed text-g700'>{body}</p>
          </div>
        ) : (
          <p key={i} className='text-[17px] leading-[1.65] text-g700'>
            {text}
          </p>
        );
      })}
    </>
  );
}

function ProjectDetail() {
  const { id } = useParams();
  const { t } = useLang();
  const projects = useProjects();
  const project = projects.find((p) => p.id === id);
  const scroller = useRef<HTMLDivElement>(null);
  const sizes = useSizes(project?.images ?? []);

  // a new project opens at its top
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [id]);

  // the same title and description the build writes into this page's HTML
  const meta = project
    ? project.kind === 'apps'
      ? caseStudyMeta(project.title, project.industry)
      : {
          title: `${project.title} case study | Ahmad Touqeer`,
          description: `${project.title} (${project.industry}): the problem, how it was built and the results, with screenshots.`,
        }
    : { title: 'Case studies | Ahmad Touqeer', description: undefined };
  usePageMeta(meta.title, meta.description);

  if (!project) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center gap-4 bg-white'>
        <p className='text-lg text-g500'>{t('notFound')}</p>
        <Link to='/#work' className='sf-link font-medium'>
          {t('backToProjectsLink')}
        </Link>
      </div>
    );
  }

  const group = groupOf(project.kind);
  // The next project in the same group, wrapping round
  const siblings = projects.filter((p) => (group ?? PROJECT_GROUPS[0]).kinds.includes(p.kind));
  const at = siblings.findIndex((p) => p.id === project.id);
  const next = siblings.length > 1 ? siblings[(at + 1) % siblings.length] : undefined;

  // Sort the pictures by shape: phone shots (not shown), full pages, and the rest
  const kindOf = (url: string) => {
    const s = sizes[url];
    if (!s) return 'unknown';
    if (s.w < 1300 && s.h > s.w * 1.4) return 'phone';
    if (s.h > s.w * 1.6) return 'page';
    return 'wide';
  };
  const page = project.images.find((u) => kindOf(u) === 'page');
  const more = project.images.filter((u) => u !== project.image && kindOf(u) === 'wide');

  // The stack card is skipped when the "how it's built" card already names every layer
  const solutionLabels = project.solutions.map((s) => splitLabel(s).label);
  const showStack = !!project.stack && !project.stack.every((r) => solutionLabels.includes(r.layer));

  const story: { title: string; tone: Tone; body: React.ReactNode }[] = [
    { title: t('challenges'), tone: 'pn', body: <Paragraphs items={project.challenges} /> },
    { title: t('solutions'), tone: 'sk', body: <Paragraphs items={project.solutions} /> },
    ...(showStack
      ? [
          {
            title: t('stack'),
            tone: 'gr' as Tone,
            body: <Paragraphs items={project.stack!.map((r) => `${r.layer}: ${r.tools}`)} />,
          },
        ]
      : []),
    { title: t('results'), tone: 'am', body: <Paragraphs items={project.results} /> },
  ];

  const tools = techLogos(project);

  return (
    <div className='relative h-full w-full bg-white'>
      <SiteNav active='work' />

      <div ref={scroller} className='absolute inset-0 z-10 overflow-x-hidden overflow-y-auto'>
        {/* 1. Cover */}
        <header key={project.id} className='mx-auto flex w-full max-w-[1240px] flex-col gap-7 px-5 pt-28 pb-14 md:px-6'>
          <div className='flex flex-wrap items-center gap-3'>
            <BackPill to={group ? `/#work-${group.slug}` : '/#work'} className='w-fit'>
              {t('backToProjects')}
            </BackPill>
            <motion.span {...reveal(0.1)}>
              <Badge tone='pu'>{project.category}</Badge>
            </motion.span>
          </div>
          <MaskTitle text={project.title} className='text-[64px] leading-[0.95] tracking-[-0.045em] md:text-[120px]' />
          {project.description[0] && (
            <motion.p {...reveal(0.2)} className='max-w-[760px] text-xl leading-[1.5] text-g600 md:text-[22px]'>
              {project.description[0]}
            </motion.p>
          )}
          <motion.dl
            {...reveal(0.3)}
            className='grid grid-cols-1 divide-y divide-g200 border-y border-g200 sm:grid-cols-2 md:grid-cols-[1fr_1.2fr_1.6fr_auto] md:divide-x md:divide-y-0'
          >
            <Fact label={t('client')}>{project.client}</Fact>
            <Fact label={t('industry')}>{project.industry}</Fact>
            <Fact label={t('services')}>{project.services}</Fact>
            <div className='flex items-center py-5 md:pl-6'>
              {project.url ? (
                <a href={project.url} target='_blank' rel='noopener noreferrer' {...sfButton('brand', 'sm')}>
                  <BtnText text={t('cfLive')} />
                  <ArrowUpRight />
                </a>
              ) : (
                project.published && <Fact label={t('published')}>{project.published}</Fact>
              )}
            </div>
          </motion.dl>
        </header>

        {/* 2. The first screen */}
        <HeroShot project={project} scroller={scroller} />

        {/* 3. Tools */}
        {tools.length > 0 && (
          <div className='mx-auto mt-16 w-full max-w-[1240px] px-5 md:px-6'>
            <TechMarquee items={tools} />
          </div>
        )}

        {/* 4. The story, more paragraphs of the description first */}
        <section className='mx-auto flex w-full max-w-[1240px] flex-col gap-5 px-5 pt-24 pb-10 md:px-6 md:pt-32'>
          {project.description.length > 1 && (
            <motion.div {...reveal()} className='mb-8 max-w-[820px]'>
              <Paragraphs items={project.description.slice(1)} />
            </motion.div>
          )}
          {story.map((s, i) => (
            <StoryCard key={s.title} n={i + 1} tone={s.tone} title={s.title}>
              {s.body}
            </StoryCard>
          ))}
        </section>

        {/* 5. The whole page, scrolled in a window */}
        {page && sizes[page] && <ScrollShot project={project} src={page} size={sizes[page]} scroller={scroller} />}

        {/* 7. Other screens */}
        {more.length > 0 && (
          <section className='mx-auto w-full max-w-[1240px] px-5 pb-10 md:px-6'>
            <motion.h2 {...reveal()} className='mb-8 font-display text-3xl font-bold tracking-[-0.03em] text-ink md:text-4xl'>
              {t('cfMore')}
            </motion.h2>
            <div className='grid gap-6 md:grid-cols-2 md:gap-8'>
              {more.map((url, i) => (
                <motion.div key={url} {...reveal((i % 2) * 0.12)}>
                  <MacWindow host={hostOf(project)} small bodyClassName='aspect-[16/10]'>
                    <img
                      src={url}
                      alt={`${project.title} — ${i + 2}`}
                      loading='lazy'
                      draggable={false}
                      className='absolute inset-0 size-full object-cover object-top select-none'
                    />
                  </MacWindow>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* 8. Next project */}
        {next && (
          <section className='px-3 pt-16 md:px-5'>
            <Link
              to={`/projects/${next.id}/`}
              className='group relative mx-auto grid max-w-[1400px] items-center gap-10 overflow-hidden rounded-[32px] bg-[#0f0d13] p-8 md:grid-cols-[1fr_1.15fr] md:rounded-[48px] md:p-14'
            >
              <span
                aria-hidden='true'
                className='pointer-events-none absolute -top-40 -left-40 size-[520px] rounded-full bg-brand/25 blur-[120px]'
              />
              <div className='relative flex flex-col items-start gap-5'>
                <span className='text-sm font-medium tracking-[0.06em] text-white/55 uppercase'>{t('cfNext')}</span>
                <MaskTitle
                  as='h2'
                  text={next.title}
                  className='text-[56px] leading-[0.95] tracking-[-0.045em] text-white md:text-[96px]'
                />
                <span className='text-lg text-white/60'>{next.industry}</span>
                <span className='mt-2 grid size-14 place-items-center rounded-full bg-brand text-white shadow-[0_8px_22px_-6px_rgba(255,66,42,0.55)] transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:translate-x-2 group-hover:scale-110'>
                  <ArrowRight className='size-6' />
                </span>
              </div>
              <motion.div
                {...reveal(0.15)}
                className='relative transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:-rotate-1'
              >
                <MacWindow host={hostOf(next)} small bodyClassName='aspect-[16/10]'>
                  <img
                    src={next.image}
                    alt=''
                    loading='lazy'
                    draggable={false}
                    className='absolute inset-0 size-full object-cover object-top select-none'
                  />
                </MacWindow>
              </motion.div>
            </Link>
          </section>
        )}

        <SiteFooter />
      </div>
    </div>
  );
}

export default ProjectDetail;
