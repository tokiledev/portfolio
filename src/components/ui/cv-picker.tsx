import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { useLang } from '@/i18n';

// The CV language picker: any "Download my CV" link calls openCvPicker(), and
// this popup shows the English and French CVs as two tilted paper sheets.
// Hovering a sheet straightens and lifts it; clicking downloads that PDF.
// Previews in /public/cv-preview-<lang>.jpg are page renders of resume/cv-*.html.

const OPEN_EVENT = 'cv-picker:open';
const BASE = import.meta.env.BASE_URL;

/** Opens the CV picker from anywhere on the page. */
export function openCvPicker() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const CVS = [
  { code: 'EN', label: 'English', file: 'Ahmad-Touqeer-CV.pdf', preview: 'cv-preview-en.jpg', tilt: -5, bg: '#efe3fb' },
  { code: 'FR', label: 'Français', file: 'Ahmad-Touqeer-CV-FR.pdf', preview: 'cv-preview-fr.jpg', tilt: 5, bg: '#d9f3fa' },
] as const;

/** Mounted once (in the footer); listens for openCvPicker(). */
export function CvPicker() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  // Escape closes; the page behind stays still while the popup is up.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // The CV in the visitor's site language is marked as the suggested one.
  const suggested = lang === 'fr' ? 'FR' : 'EN';

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className='fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-ink/35 p-4 backdrop-blur-md'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role='dialog'
            aria-modal='true'
            aria-labelledby='cv-picker-title'
            className='relative w-full max-w-[640px] overflow-hidden rounded-[36px] bg-[linear-gradient(135deg,#efe3fb_0%,#fbe3f7_55%,#fff0eb_100%)] px-6 pt-10 pb-8 text-center shadow-[0_40px_100px_-30px_rgba(21,18,26,0.55)] sm:px-10'
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type='button'
              aria-label='Close'
              onClick={() => setOpen(false)}
              className='absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-white/80 text-ink transition-[rotate,background-color] duration-300 hover:rotate-90 hover:bg-white'
            >
              <X className='size-5' />
            </button>

            <h2
              id='cv-picker-title'
              className='m-0 font-display text-3xl leading-[1.05] font-extrabold tracking-[-0.04em] text-ink sm:text-4xl'
            >
              {t('cvPickTitle')}
            </h2>
            <p className='mx-auto mt-3 mb-0 max-w-[400px] text-[15px] leading-[1.55] text-g700'>{t('cvPickText')}</p>

            <div className='mt-9 grid grid-cols-2 gap-4 sm:gap-8'>
              {CVS.map((cv, i) => (
                <motion.a
                  key={cv.code}
                  href={`${BASE}${cv.file}`}
                  download={cv.file}
                  onClick={() => setTimeout(() => setOpen(false), 350)}
                  className='group flex flex-col items-center gap-4 rounded-[28px] p-3 outline-none focus-visible:ring-2 focus-visible:ring-ink sm:p-4'
                  style={{ backgroundColor: cv.bg }}
                  initial={{ opacity: 0, y: 50, rotate: 0 }}
                  animate={{ opacity: 1, y: 0, rotate: cv.tilt }}
                  whileHover={{ rotate: 0, y: -10, scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.08 + i * 0.08 }}
                >
                  {/* the paper sheet, with a folded corner and a shine that sweeps over on hover */}
                  <span className='relative block w-full overflow-hidden rounded-lg bg-white shadow-[0_18px_40px_-18px_rgba(21,18,26,0.45)]'>
                    <img
                      src={`${BASE}${cv.preview}`}
                      alt={`${cv.label} CV preview`}
                      className='block aspect-[210/297] w-full object-cover object-top'
                    />
                    <span
                      aria-hidden='true'
                      className='pointer-events-none absolute top-0 right-0 size-7 bg-[linear-gradient(225deg,transparent_50%,#e6e1ea_50%)] shadow-[-2px_2px_4px_rgba(21,18,26,0.12)]'
                    />
                    <span
                      aria-hidden='true'
                      className='pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)] transition-[left] duration-700 group-hover:left-[120%]'
                    />
                    <span className='absolute top-2.5 left-2.5 rounded-full bg-ink px-2.5 py-1 font-display text-xs font-extrabold tracking-[0.06em] text-white'>
                      {cv.code}
                    </span>
                    {cv.code === suggested && (
                      <span className='absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-ink shadow-sm'>
                        <i className='size-1.5 animate-pulse rounded-full bg-[#25d366]' />
                        {t('cvPickSuggested')}
                      </span>
                    )}
                  </span>
                  <span className='flex flex-col items-center gap-1'>
                    <b className='font-display text-lg font-bold tracking-[-0.03em] text-ink sm:text-xl'>{cv.label}</b>
                    <span className='flex items-center gap-1.5 text-[13px] font-medium text-g600 transition-colors group-hover:text-brand'>
                      <Download className='size-3.5 transition-transform duration-300 group-hover:translate-y-0.5' />
                      {t('cvPickDownload')}
                    </span>
                  </span>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
