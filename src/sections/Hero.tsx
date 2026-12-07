import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

import { ClientLogo } from '@/components/ui/client-logo';
import { Robot } from '@/components/ui/robot-hero';
import { RichTitle } from '@/components/ui/rich';
import { BtnText, sfButton } from '@/components/ui/sf';
import { useGoTo } from '@/components/ui/site';
import { useLang } from '@/i18n';
import { ToolPill } from '@/sections/ToolPill';

// Hero, after Social Fame's first screen (tw-hero): the pill, the big title,
// two buttons and a proof line (and the 3D robot below on smaller screens).
// No stickers, emojis or fact cards.
// The fluid cursor shows through this section (it is transparent).

const CLIENTS = ['Allianz France', 'Havas Group', 'KHOME', 'Sopra Steria'];
const EXPO = [0.16, 1, 0.3, 1] as const;

/** True on screens 1280px and wider, where the tool pill stands upright on the left. */
function useXl() {
  const query = '(min-width: 1280px)';
  const [xl, setXl] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setXl(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return xl;
}

/** The robot's starting spot at the top right of the hero (wide screens). */
export const ROBOT_SPOT_ID = 'robot-spot';

/** `robot`: draw the robot in the stage (phones and tablets). */
export function Hero({ robot = true }: { robot?: boolean }) {
  const { t } = useLang();
  const go = useGoTo();
  const xl = useXl();

  return (
    <section id='top' className='relative overflow-hidden pt-28 md:pt-36 xl:min-h-[920px]'>
      {/* The tool pill, upright on the left on wide screens: opens top to bottom */}
      {xl && (
        <div className='absolute top-28 left-[3%] z-10 2xl:left-[6%]'>
          <ToolPill vertical />
        </div>
      )}

      {/* The robot's spot, top right on wide screens. The page draws the robot
          here in a fixed layer that glides down to the bottom-right corner as
          the page scrolls. Smaller screens show it in the stage below. */}
      <div
        id={ROBOT_SPOT_ID}
        aria-hidden='true'
        className='absolute top-14 right-0 hidden size-[440px] lg:block xl:right-[2%] xl:size-[500px]'
      />

      <div className='relative z-10 flex flex-col items-center px-5 text-center'>
        {/* Pill */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EXPO }}
          className='m-0 inline-flex h-[30px] items-center gap-2 rounded-full bg-[linear-gradient(#fff,#fbfbfb_93%,#f6f6f6)] pr-3 pl-[3px] text-[13.5px] font-medium tracking-[-0.01em] text-g600 shadow-[0_0_0_1px_#eceaf1,0_1px_2px_rgba(21,18,26,0.05)]'
        >
          <b className='inline-flex h-6 items-center gap-1.5 rounded-full bg-g100 px-2.5 text-[12.5px] font-semibold text-ink'>
            <i className='size-1.5 animate-pulse rounded-full bg-green6' />
            {t('heroPillTag')}
          </b>
          {t('heroPill')}
        </motion.p>

        {/* Title (the translated string has {slots} for stickers; drop them) */}
        <RichTitle
          as='h1'
          text={t('heroTitle').replace(/\s*\{\w+\}/g, '')}
          className='mt-7 max-w-[1000px] text-balance text-[38px] leading-[1.04] md:text-[72px] md:leading-[1.02]'
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EXPO, delay: 0.5 }}
          className='mt-7 max-w-[640px] text-lg leading-[1.4] font-medium tracking-[-0.025em] text-ink md:text-[22px]'
        >
          {t('heroSub')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EXPO, delay: 0.65 }}
          className='mt-10 flex w-full flex-col justify-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3.5'
        >
          <a
            href='#work'
            onClick={(e) => {
              e.preventDefault();
              go('work');
            }}
            {...sfButton('brand', 'lg')}
          >
            <BtnText text={t('heroCtaWork')} />
            <ArrowDown />
          </a>
          <a
            href='#contact'
            onClick={(e) => {
              e.preventDefault();
              go('contact');
            }}
            {...sfButton('muted', 'lg')}
          >
            <BtnText text={t('contactLabel')} />
          </a>
        </motion.div>

        {/* Proof line: who I built for, as their real logos */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className='mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 text-sm font-medium text-g600'
        >
          {t('heroProof')}
          {CLIENTS.map((c) => (
            <span
              key={c}
              className='flex items-center text-[18px] opacity-60 grayscale transition-[filter,opacity] duration-300 hover:opacity-100 hover:grayscale-0'
            >
              <ClientLogo org={c} />
            </span>
          ))}
        </motion.p>
      </div>

      {/* The robot, on phones and tablets (wide screens use the fixed layer) */}
      {robot ? (
        <div className='relative mx-auto mt-6 h-[420px] w-full max-w-[1280px] md:h-[520px]'>
          <Robot size={1.6} />
        </div>
      ) : (
        <div className='h-16' />
      )}

      {/* Smaller screens: the tool pill lies under the buttons, opens left to right */}
      {!xl && (
        <div className='relative z-10 pb-28'>
          <ToolPill />
        </div>
      )}
    </section>
  );
}
