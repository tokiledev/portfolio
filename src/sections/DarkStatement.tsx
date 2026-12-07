import { Fragment, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

import { useLang } from '@/i18n';

// The dark band from Social Fame, as a rounded card on the white page (no hard
// edges between sections): a huge statement whose letters light up
// one by one, then the line under it. (The orange pill now opens in the hero.)

const EASE = [0.22, 1, 0.36, 1] as const;

export function DarkStatement() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: false, amount: 0.35 });
  const title = t('darkTitle');

  return (
    <section className='bg-white px-3 md:px-5'>
      <div className='relative overflow-hidden rounded-[32px] bg-[#0f0d13] px-5 py-28 text-white md:rounded-[48px] md:py-36'>
        <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_70%,rgba(124,92,224,0.14),transparent_70%)]' />
        <div ref={ref} className='relative mx-auto flex max-w-[1280px] flex-col items-center gap-10'>
          <h2 className='sf-h m-0 text-center text-[13vw] leading-[1.04] tracking-[-0.045em] text-white md:text-[8.4vw] xl:text-[128px]'>
            {/* Letters light up one by one; each word stays on one line. */}
            {title.split(' ').map((w, wi, words) => {
              const offset = words.slice(0, wi).join(' ').length + (wi ? 1 : 0);
              return (
                <Fragment key={wi}>
                  {wi > 0 && ' '}
                  <span className='inline-block whitespace-nowrap'>
                    {[...w].map((c, ci) => (
                      <motion.span
                        key={ci}
                        className='inline-block'
                        initial={{ color: 'rgba(255,255,255,0.12)' }}
                        animate={{
                          color: on ? '#ffffff' : 'rgba(255,255,255,0.12)',
                        }}
                        transition={{
                          duration: 0.15,
                          delay: 0.14 + (offset + ci) * 0.03,
                        }}
                      >
                        {c}
                      </motion.span>
                    ))}
                  </span>
                </Fragment>
              );
            })}
          </h2>

          <motion.p
            className='m-0 max-w-[520px] text-center text-lg leading-[1.5] text-white/60 md:text-xl'
            initial={{ opacity: 0, y: 12 }}
            animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.9 }}
          >
            {t('darkSub')}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
