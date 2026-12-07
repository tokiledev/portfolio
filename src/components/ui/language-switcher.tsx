import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Languages } from 'lucide-react';

import { LANGUAGES, useLang } from '@/i18n';
import { cn } from '@/lib/utils';

// Language selector, grey and orange like the header.
// Wide screens: the language codes in a grey pill with one sliding pill, the
// same motion as the centre menu. It rests in orange on the current language
// and slides over in white to the one you hover.
// Smaller screens: a grey pill with the current language in orange, opening
// a dropdown.

function InlineSwitcher() {
  const { lang, setLang } = useLang();
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const current = LANGUAGES.findIndex((l) => l.code === lang);
  const target = hovered ?? current;
  const onCurrent = target === current;

  useLayoutEffect(() => {
    const place = () => {
      const el = items.current[target];
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [target]);

  return (
    <div
      role='radiogroup'
      aria-label='Choose language'
      onMouseLeave={() => setHovered(null)}
      className='relative hidden items-center gap-0.5 rounded-full bg-g100 p-[5px] lg:flex'
    >
      {pill && (
        <span
          aria-hidden='true'
          className={cn(
            'absolute top-[5px] left-0 h-9 rounded-full transition-[transform,width,background-color,box-shadow] duration-[260ms] ease-(--spring-out)',
            onCurrent
              ? 'bg-brand shadow-[0_4px_12px_-4px_rgba(255,66,42,0.6)]'
              : 'bg-white shadow-[0_1px_2px_#3a1b4714,0_4px_10px_#3a1b470f]'
          )}
          style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
        />
      )}
      {LANGUAGES.map((option, i) => (
        <button
          key={option.code}
          ref={(el) => {
            items.current[i] = el;
          }}
          type='button'
          role='radio'
          aria-checked={i === current}
          aria-label={option.label}
          title={option.label}
          onMouseEnter={() => setHovered(i)}
          onFocus={() => setHovered(i)}
          onBlur={() => setHovered(null)}
          onClick={() => setLang(option.code)}
          className={cn(
            'relative z-10 h-9 rounded-full px-3 text-[13px] leading-none font-semibold uppercase transition-colors duration-150',
            i === target ? (onCurrent ? 'text-white' : 'text-ink') : i === current ? 'text-brand' : 'text-g700 hover:text-ink'
          )}
        >
          {option.code}
        </button>
      ))}
    </div>
  );
}

function DropdownSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <div className='relative lg:hidden'>
      <button
        type='button'
        aria-label='Choose language'
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className='group flex h-[46px] items-center gap-1 rounded-full bg-g100 px-[5px] transition-colors hover:bg-g200'
      >
        <span className='flex h-9 items-center gap-2 rounded-full bg-brand pr-3.5 pl-2.5 text-sm font-semibold text-white shadow-[0_4px_12px_-4px_rgba(255,66,42,0.6)]'>
          <Languages className='h-4 w-4' />
          {lang.toUpperCase()}
        </span>
        <i className='grid h-[34px] w-[34px] place-items-center rounded-full transition-colors group-hover:bg-white'>
          <ChevronDown
            className={`h-3 w-3 text-g700 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] ${open ? 'rotate-180' : ''}`}
          />
        </i>
      </button>

      {open && (
        <>
          {/* click-away backdrop */}
          <div className='fixed inset-0 z-40' onClick={() => setOpen(false)} />
          <div className='absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-3xl bg-white p-1.5 shadow-[0_24px_60px_-24px_rgba(21,18,26,0.3),0_0_0_1px_rgba(21,18,26,0.04)]'>
            {LANGUAGES.map((option) => (
              <button
                key={option.code}
                type='button'
                onClick={() => {
                  setLang(option.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-full px-4 py-2.5 text-left text-sm transition-colors ${
                  option.code === lang ? 'bg-brand font-semibold text-white' : 'font-medium text-g700 hover:bg-g100'
                }`}
              >
                {option.label}
                <span className={`text-xs uppercase ${option.code === lang ? 'text-white/75' : 'text-g500'}`}>{option.code}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function LanguageSwitcher() {
  return (
    <>
      <InlineSwitcher />
      <DropdownSwitcher />
    </>
  );
}
