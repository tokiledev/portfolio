import { useState } from 'react';

import { cn } from '@/lib/utils';
import type { Project } from '@/data/projects';

// Tool logos, shown as Social Fame chips: the home page's headline stack,
// the Skills groups, and on each case study the tools that project actually
// used, found by matching its Stack text. Logos come from
// cdn.simpleicons.org/<slug> unless a full URL is given; a logo that fails to
// load falls back to the tool's initials.

export type Tech = { label: string; src: string };

/** A tool's logo, or its initials if the logo won't load. */
export function TechLogo({ label, src, className }: Tech & { className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    const initials = label
      .split(/[\s.+-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join('');
    return <span className={cn('grid place-items-center text-[9px] font-bold text-g700', className)}>{initials}</span>;
  }
  return (
    <img
      src={src.startsWith('http') ? src : `https://cdn.simpleicons.org/${src}`}
      alt=''
      draggable={false}
      onError={() => setFailed(true)}
      className={cn('object-contain', className)}
    />
  );
}

/** A tool as a Social Fame tag: white pill, hairline border, logo in a grey circle. */
export function TechChip({ label, src, size = 'md' }: Tech & { size?: 'md' | 'lg' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-g200 bg-white font-medium whitespace-nowrap text-g700 shadow-[0_1px_2px_rgba(21,18,26,0.04)] transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_18px_-8px_rgba(21,18,26,0.25)]',
        size === 'lg' ? 'py-1.5 pr-4 pl-1.5 text-sm' : 'py-1 pr-3 pl-1 text-[13px]'
      )}
    >
      <span className={cn('grid shrink-0 place-items-center rounded-full bg-g100', size === 'lg' ? 'size-8' : 'size-6')}>
        <TechLogo label={label} src={src} className={size === 'lg' ? 'size-[18px]' : 'size-3.5'} />
      </span>
      {label}
    </span>
  );
}

const BASE = `${window.location.origin}${import.meta.env.BASE_URL}`;

/** The headline skills on the home page, grouped left to right by layer. */
export const HEADLINE_STACK: Tech[] = [
  { label: 'Claude Code', src: 'claude' },
  { label: 'Hugging Face', src: 'huggingface' },
  { label: 'LangGraph', src: 'https://cdn.simpleicons.org/langgraph/1C3C3C' },
  { label: 'MCP', src: 'modelcontextprotocol' },
  { label: 'n8n', src: 'n8n' },
  { label: 'Zapier', src: 'zapier' },
  // no simple-icons entry: served from /public
  { label: 'Lovable', src: `${BASE}lovable-color.svg` },
  { label: 'TypeScript', src: 'typescript' },
  { label: 'React', src: 'react' },
  { label: 'Next.js', src: 'nextdotjs' },
  { label: 'Python', src: 'python' },
  { label: 'FastAPI', src: 'fastapi' },
  { label: 'PostgreSQL', src: 'postgresql' },
  { label: 'Supabase', src: 'supabase' },
  { label: 'GitHub', src: 'github' },
  { label: 'Docker', src: 'docker' },
  {
    label: 'AWS',
    src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/amazonwebservices/amazonwebservices-plain-wordmark.svg',
  },
  { label: 'Azure', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/azure/azure-original.svg' },
];

/** Every tool a project can show: its logo and the words that name it in a Stack line. */
const TECH: (Tech & { match: RegExp })[] = [
  // Frontend
  { label: 'Next.js', src: 'nextdotjs', match: /next\.js/i },
  { label: 'React', src: 'react', match: /\breact\b/i },
  { label: 'TypeScript', src: 'typescript', match: /typescript/i },
  { label: 'JavaScript', src: 'javascript', match: /javascript/i },
  { label: 'HTML', src: 'html5', match: /\bhtml\b(?! form)/i },
  { label: 'CSS', src: 'css', match: /(?<!tailwind )\bcss\b/i },
  { label: 'Tailwind CSS', src: 'tailwindcss', match: /tailwind/i },
  { label: 'GSAP', src: 'greensock', match: /gsap/i },
  { label: 'Three.js', src: 'threedotjs', match: /three\.js/i },
  { label: 'Shopify', src: 'shopify', match: /shopify/i },
  // Backend & data
  { label: 'Python', src: 'python', match: /python/i },
  { label: 'FastAPI', src: 'fastapi', match: /fastapi/i },
  { label: 'Node.js', src: 'nodedotjs', match: /\bnode\b/i },
  { label: 'Prisma', src: 'prisma', match: /prisma/i },
  { label: 'Drizzle', src: 'drizzle', match: /drizzle/i },
  { label: 'Zod', src: 'zod', match: /\bzod\b/i },
  { label: 'Supabase', src: 'supabase', match: /supabase/i },
  { label: 'PostgreSQL', src: 'postgresql', match: /postgres/i },
  { label: 'SQLite', src: 'sqlite', match: /sqlite/i },
  { label: 'NumPy', src: 'numpy', match: /numpy/i },
  // its brand color is white, invisible on a light chip
  { label: 'Better Auth', src: 'betterauth/000000', match: /better auth/i },
  // AI
  { label: 'Claude', src: 'claude', match: /claude/i },
  { label: 'Anthropic', src: 'anthropic', match: /anthropic/i },
  // dropped from simple-icons; the last release that has it
  { label: 'OpenAI', src: 'https://cdn.jsdelivr.net/npm/simple-icons@9.21.0/icons/openai.svg', match: /openai/i },
  { label: 'Ollama', src: 'ollama', match: /ollama/i },
  { label: 'Hugging Face', src: 'huggingface', match: /sentence-transformers|setfit|hugging face/i },
  { label: 'Workers AI', src: 'cloudflareworkers', match: /workers ai/i },
  // Automation & integrations
  { label: 'n8n', src: 'n8n', match: /\bn8n\b/i },
  { label: 'HubSpot', src: 'hubspot', match: /hubspot/i },
  { label: 'Airtable', src: 'airtable', match: /airtable/i },
  { label: 'Google Sheets', src: 'googlesheets', match: /google sheets/i },
  { label: 'Gmail', src: 'gmail', match: /gmail/i },
  { label: 'Typeform', src: 'typeform', match: /typeform/i },
  { label: 'Telegram', src: 'telegram', match: /telegram/i },
  { label: 'Resend', src: 'resend', match: /resend/i },
  // Payments
  { label: 'Stripe', src: 'stripe', match: /stripe/i },
  { label: 'Revolut', src: 'revolut', match: /revolut/i },
  // Real time & media
  { label: 'Pusher', src: 'pusher', match: /pusher/i },
  { label: 'Cloudflare R2', src: 'cloudflare', match: /\br2\b/i },
  // Hosting & tooling
  { label: 'Cloudflare', src: 'cloudflare', match: /cloudflare(?! r2| ai)/i },
  { label: 'Cloudflare Workers', src: 'cloudflareworkers', match: /workers via|cloudflare workers(?! ai)/i },
  { label: 'Vercel', src: 'vercel', match: /vercel/i },
  { label: 'Docker', src: 'docker', match: /docker/i },
  { label: 'GitHub Actions', src: 'githubactions', match: /github actions/i },
  { label: 'GitHub', src: 'github', match: /github(?! actions)/i },
  { label: 'Sentry', src: 'sentry', match: /sentry/i },
  { label: 'Vitest', src: 'vitest', match: /vitest/i },
  { label: 'pytest', src: 'pytest', match: /pytest/i },
];

/** The Shopify builds have no Stack table; this is what every one of them used. */
const SHOPIFY_STACK = 'Shopify · HTML · CSS · JavaScript';

/** The project's tools, in the order its Stack first names them. */
export function techLogos(project: Project): Tech[] {
  const text = project.stack ? project.stack.map((row) => row.tools).join(' · ') : SHOPIFY_STACK;
  const seen = new Set<string>();
  return TECH.map((tech) => ({ tech, at: text.search(tech.match) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .filter(({ tech }) => {
      // two names can share one logo (Cloudflare, Workers AI): keep the one named first
      if (seen.has(tech.src)) return false;
      seen.add(tech.src);
      return true;
    })
    .map(({ tech }) => ({ label: tech.label, src: tech.src }));
}
