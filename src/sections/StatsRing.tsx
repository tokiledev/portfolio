import { motion } from 'framer-motion';
import { BarChart3, Bot, Brain, Cloud, Database, Sparkles, Workflow, Zap } from 'lucide-react';

import { RichTitle, Sticker, type StickerColor } from '@/components/ui/rich';
import { Eyebrow } from '@/components/ui/sf';
import { TechLogo, type Tech } from '@/data/tech-logos';
import { useLang, type StringKey } from '@/i18n';

// Social Fame's rating ring, with real numbers instead of ratings: a big
// white circle in the middle (projects delivered and who for), a slowly
// turning ring of icon stickers and tool logos around it, and fact cards
// floating at its edge. No stars, no names, no invented scores.

type Orb = { kind: 'icon'; icon: typeof Bot; color: StickerColor } | { kind: 'logo'; tech: Tech; bg: string };

const ORBS: Orb[] = [
  { kind: 'icon', icon: Zap, color: 'orange' },
  { kind: 'logo', tech: { label: 'n8n', src: 'n8n' }, bg: '#7c5ce0' },
  { kind: 'icon', icon: Bot, color: 'pink' },
  { kind: 'logo', tech: { label: 'Python', src: 'python' }, bg: '#ff7a5c' },
  { kind: 'icon', icon: Database, color: 'sky' },
  { kind: 'logo', tech: { label: 'Claude', src: 'claude' }, bg: '#ffc83d' },
  { kind: 'icon', icon: Workflow, color: 'green' },
  { kind: 'logo', tech: { label: 'React', src: 'react' }, bg: '#2b3a8c' },
  { kind: 'icon', icon: Brain, color: 'purple' },
  { kind: 'logo', tech: { label: 'PostgreSQL', src: 'postgresql' }, bg: '#ff8fc8' },
  { kind: 'icon', icon: Cloud, color: 'sky' },
  { kind: 'logo', tech: { label: 'LangGraph', src: 'https://cdn.simpleicons.org/langgraph/1C3C3C' }, bg: '#b8e94a' },
];

const FACTS: { value: string; label: StringKey; pos: string }[] = [
  { value: '5+', label: 'meStatsAI', pos: 'lg:right-[calc(100%-6%)] lg:top-[44%]' },
  { value: '4', label: 'meStatsClients', pos: 'lg:left-[calc(100%-6%)] lg:top-[26%]' },
  { value: '1,000+', label: 'meStatsThemes', pos: 'lg:left-[calc(100%-8%)] lg:top-[60%]' },
];

export function StatsRing() {
  const { t } = useLang();
  const n = ORBS.length;

  return (
    <section className='overflow-hidden bg-white px-5 py-28'>
      <div className='mx-auto flex max-w-[1240px] flex-col items-center gap-14'>
        <div className='flex flex-col items-center gap-7 text-center'>
          <Eyebrow icon={BarChart3}>{t('eyNumbers')}</Eyebrow>
          <RichTitle text={t('statsTitle')} className='text-5xl leading-none md:text-[72px]' />
        </div>

        <div className='relative aspect-square w-full max-w-[700px]'>
          {/* ring line */}
          <div className='absolute inset-[13%] rounded-full border border-g300' />

          {/* turning ring of orbs (each counter-turns to stay upright) */}
          <motion.div
            className='absolute inset-0'
            animate={{ rotate: 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
          >
            {ORBS.map((orb, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2;
              const left = 50 + 37 * Math.cos(a);
              const top = 50 + 37 * Math.sin(a);
              return (
                <div
                  key={i}
                  className='absolute size-[13%] -translate-x-1/2 -translate-y-1/2'
                  style={{ left: `${left}%`, top: `${top}%` }}
                >
                  <motion.div
                    className='size-full'
                    animate={{ rotate: -360 }}
                    transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                  >
                    <motion.div
                      className='size-full'
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: false }}
                      whileHover={{ scale: 1.15, rotate: 10 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 14, delay: 0.2 + i * 0.06 }}
                    >
                      {orb.kind === 'icon' ? (
                        <Sticker icon={orb.icon} color={orb.color} className='size-full' delay={0.2 + i * 0.06} tilt={0} />
                      ) : (
                        <span
                          className='grid size-full place-items-center rounded-full shadow-[0_10px_24px_-8px_rgba(21,18,26,0.25)]'
                          style={{ background: orb.bg }}
                        >
                          <span className='grid size-[58%] place-items-center rounded-full bg-white'>
                            <TechLogo {...orb.tech} className='size-[56%]' />
                          </span>
                        </span>
                      )}
                    </motion.div>
                  </motion.div>
                </div>
              );
            })}
          </motion.div>

          {/* centre: projects delivered, and who for */}
          <motion.div
            className='absolute inset-[23%] flex flex-col items-center justify-center rounded-full border border-g200 bg-white text-center shadow-[0_30px_70px_-30px_rgba(21,18,26,0.18)]'
            initial={{ scale: 0.85, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: false }}
            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          >
            <p className='m-0 flex items-baseline gap-1'>
              <span className='sf-h text-[clamp(52px,14vw,112px)] leading-none'>100</span>
              <span className='font-display text-[clamp(26px,6vw,44px)] font-extrabold tracking-[-0.04em] text-g500'>+</span>
            </p>
            <p className='m-0 mt-2 flex items-center gap-2 text-[clamp(13px,2.4vw,16px)] font-medium text-g600'>
              <Sparkles className='size-4 text-brand' />
              {t('meStatsProjects')}
            </p>
            <p className='m-0 mt-4 hidden max-w-[70%] text-xs leading-relaxed text-g500 sm:block'>
              Allianz France · Havas Group · KHOME · Sopra Steria
            </p>
          </motion.div>

          {/* fact cards on the ring's edge (wide screens); a row below otherwise */}
          <div className='absolute inset-0 hidden lg:block'>
            {FACTS.map((f, i) => (
              <motion.div
                key={f.label}
                className={`absolute w-[200px] rounded-2xl border border-g200 bg-white px-6 py-4 shadow-[0_12px_30px_-14px_rgba(21,18,26,0.18)] ${f.pos}`}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.6 + i * 0.15 }}
              >
                <b className='block font-display text-[19px] font-bold tracking-[-0.02em] text-ink'>{f.value}</b>
                <small className='block max-w-[160px] text-[13px] leading-snug text-g600'>{t(f.label)}</small>
              </motion.div>
            ))}
          </div>
        </div>

        <div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-3 lg:hidden'>
          {FACTS.map((f) => (
            <div key={f.label} className='rounded-2xl border border-g200 bg-white px-5 py-4'>
              <b className='block font-display text-[19px] font-bold tracking-[-0.02em] text-ink'>{f.value}</b>
              <small className='block text-[13px] leading-snug text-g600'>{t(f.label)}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
