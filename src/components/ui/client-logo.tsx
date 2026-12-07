import { cn } from '@/lib/utils';

// Real logos of the companies I worked with (official marks from Wikimedia
// Commons, saved in /public/logos). KHOME has no public logo, so it is set as
// a wordmark. Heights are tuned per logo so they look the same size.

const BASE = `${import.meta.env.BASE_URL}logos/`;

const LOGOS: Record<string, { src: string; h: number } | undefined> = {
  'Allianz France': { src: `${BASE}allianz.svg`, h: 1.35 },
  'Havas Group': { src: `${BASE}havas.svg`, h: 0.95 },
  'Sopra Steria': { src: `${BASE}sopra-steria.svg`, h: 1.15 },
};

/** True if the company has a logo here (KHOME counts: it gets a wordmark). */
export const hasClientLogo = (org: string) => org in LOGOS || org === 'KHOME';

/** A client's logo, sized by the parent's font size (1em is the base height). */
export function ClientLogo({ org, className }: { org: string; className?: string }) {
  const logo = LOGOS[org];
  if (!logo)
    return (
      <span
        aria-label={org}
        className={cn('font-display text-[1.15em] leading-none font-extrabold tracking-[0.08em] text-ink', className)}
      >
        {org}
      </span>
    );
  return (
    <img
      src={logo.src}
      alt={org}
      title={org}
      loading='lazy'
      className={cn('block w-auto', className)}
      style={{ height: `${logo.h}em` }}
    />
  );
}
