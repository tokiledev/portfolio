import { motion } from 'framer-motion';
import { FileDown, Mail } from 'lucide-react';
import { FancyQr } from '@/components/ui/fancy-qr';
import { RichTitle } from '@/components/ui/rich';
import { BookCall } from '@/sections/BookCall';
import { BtnText, sfButton } from '@/components/ui/sf';
import { useLang } from '@/i18n';

// Closing call to action on a light pastel card: the heading, my photo, the email and
// CV buttons, and the WhatsApp QR on a white card tilted at the side.

// WhatsApp: +33 6 51 96 47 71
const WHATSAPP_URL = 'https://wa.me/33651964771';
const PHOTO = `${import.meta.env.BASE_URL}ahmad-touqeer.jpg`;

export function Contact() {
  const { t } = useLang();

  return (
    <section id='contact' className='bg-white px-5 py-24'>
      <div className='relative mx-auto flex max-w-[1240px] flex-col items-center gap-12 overflow-hidden rounded-[40px] bg-[linear-gradient(135deg,#efe3fb_0%,#fbe3f7_55%,#fff0eb_100%)] px-6 py-16 text-ink md:px-16 md:py-20 lg:flex-row lg:justify-between'>
        <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_15%_100%,rgba(255,255,255,0.75),transparent_70%),radial-gradient(35%_45%_at_90%_0%,rgba(255,255,255,0.6),transparent_70%)]' />

        <div className='relative flex max-w-[600px] flex-col items-center gap-6 text-center lg:items-start lg:text-left'>
          <motion.img
            src={PHOTO}
            alt='Ahmad Touqeer'
            className='size-20 rounded-full border-4 border-white object-cover shadow-[0_10px_30px_-8px_rgba(21,18,26,0.3)]'
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: false }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
          />
          <RichTitle
            text={`${t('contactHeading')} ${t('contactHeadingItalic')}`}
            className='text-5xl leading-[0.98] text-ink md:text-7xl'
          />
          <p className='m-0 text-lg leading-[1.6] text-g700'>{t('contactText')}</p>
          <div className='flex flex-wrap items-center justify-center gap-3 lg:justify-start'>
            <a href='mailto:ahmadtouqeer1995@gmail.com' {...sfButton('brand', 'md', 'max-w-full')}>
              <Mail />
              <span className='truncate'>ahmadtouqeer1995@gmail.com</span>
            </a>
            <a
              href={`${import.meta.env.BASE_URL}Ahmad-Touqeer-CV.pdf`}
              target='_blank'
              rel='noopener noreferrer'
              {...sfButton('white', 'md')}
            >
              <FileDown />
              <BtnText text={t('downloadCv')} />
            </a>
          </div>
        </div>

        <motion.a
          href={WHATSAPP_URL}
          target='_blank'
          rel='noopener noreferrer'
          aria-label='Chat on WhatsApp'
          className='relative shrink-0 rounded-[28px] bg-white text-ink shadow-[0_30px_60px_-24px_rgba(21,18,26,0.35)]'
          initial={{ opacity: 0, y: 40, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, rotate: -3 }}
          whileHover={{ rotate: 0, scale: 1.03 }}
          viewport={{ once: false }}
          transition={{ type: 'spring', stiffness: 120, damping: 15 }}
        >
          <div className='flex flex-col items-center gap-4 px-7 pt-7 pb-6'>
            {/* the code inside camera-style corner brackets, with a scan line sweeping over it */}
            <div className='relative size-[220px] p-3'>
              {[
                'top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-2xl',
                'top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-2xl',
                'bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-2xl',
                'bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-2xl',
              ].map((c) => (
                <i key={c} aria-hidden='true' className={`absolute size-8 border-ink ${c}`} />
              ))}
              <FancyQr value={WHATSAPP_URL} photo={PHOTO} className='size-full' />
              <span
                aria-hidden='true'
                className='pointer-events-none absolute inset-x-2 top-0 h-10 rounded-full bg-[linear-gradient(180deg,transparent,rgba(255,95,138,0.28),transparent)] animate-[qrScan_2.8s_ease-in-out_1.2s_infinite]'
              />
            </div>
            <span className='flex items-center gap-2 rounded-full bg-g100 px-4 py-2 text-sm font-semibold'>
              <i className='size-2 animate-pulse rounded-full bg-[#25d366]' />
              {t('scanWhatsapp')}
            </span>
          </div>
        </motion.a>
      </div>

      <BookCall />
    </section>
  );
}
