import type { Lang } from '@/i18n';
import type { Tech } from '@/data/tech-logos';

// The tools I use, grouped for the Stack section. Logos come from
// cdn.simpleicons.org by slug; a full URL covers anything simple-icons lacks.

export type CategoryId = 'ai' | 'automation' | 'languages' | 'frontend' | 'styling' | 'backend' | 'database' | 'cloud';

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons';

export const CATEGORIES: { id: CategoryId; items: Tech[] }[] = [
  {
    id: 'ai',
    items: [
      { label: 'LangChain', src: 'langchain' },
      // official mark is #7FC8FF — too light on white, so use LangChain's dark brand color
      { label: 'LangGraph', src: 'https://cdn.simpleicons.org/langgraph/1C3C3C' },
      { label: 'CrewAI', src: 'crewai' },
      { label: 'MCP', src: 'modelcontextprotocol' },
      { label: 'Hugging Face', src: 'huggingface' },
      { label: 'Claude Code', src: 'claude' },
      { label: 'OpenAI', src: 'https://cdn.jsdelivr.net/npm/simple-icons@9.21.0/icons/openai.svg' },
      { label: 'Gemini', src: 'googlegemini' },
    ],
  },
  {
    id: 'cloud',
    items: [
      { label: 'Docker', src: 'docker' },
      { label: 'Git', src: 'git' },
      { label: 'GitHub', src: 'github' },
      { label: 'AWS', src: `${DEVICON}/amazonwebservices/amazonwebservices-plain-wordmark.svg` },
      { label: 'Azure', src: `${DEVICON}/azure/azure-original.svg` },
      { label: 'Google Cloud', src: 'googlecloud' },
      { label: 'Vercel', src: 'vercel' },
      { label: 'Cloudflare', src: 'cloudflare' },
    ],
  },
  {
    id: 'automation',
    items: [
      { label: 'n8n', src: 'n8n' },
      { label: 'Make', src: 'make' },
      { label: 'Zapier', src: 'zapier' },
      // no simple-icons entry: served from /public
      { label: 'Lovable', src: `${window.location.origin}${import.meta.env.BASE_URL}lovable-color.svg` },
      { label: 'Shopify', src: 'shopify' },
    ],
  },
  {
    id: 'backend',
    items: [
      { label: 'FastAPI', src: 'fastapi' },
      { label: 'Node.js', src: 'nodedotjs' },
      { label: 'REST APIs', src: 'postman' },
      { label: 'Stripe', src: 'stripe' },
    ],
  },
  {
    id: 'languages',
    items: [
      { label: 'Python', src: 'python' },
      { label: 'TypeScript', src: 'typescript' },
      { label: 'JavaScript', src: 'javascript' },
    ],
  },
  {
    id: 'frontend',
    items: [
      { label: 'React', src: 'react' },
      { label: 'Next.js', src: 'nextdotjs' },
      { label: 'Vue.js', src: 'vuedotjs' },
    ],
  },
  {
    id: 'styling',
    items: [
      { label: 'HTML5', src: 'html5' },
      { label: 'CSS', src: 'css' },
      { label: 'Tailwind CSS', src: 'tailwindcss' },
    ],
  },
  {
    id: 'database',
    items: [
      { label: 'PostgreSQL', src: 'postgresql' },
      { label: 'Supabase', src: 'supabase' },
      { label: 'Airtable', src: 'airtable' },
    ],
  },
];

export const HEADINGS: Record<Lang, Record<CategoryId, string>> = {
  en: {
    ai: 'AI & Agents',
    automation: 'Automation & No-code',
    languages: 'Languages',
    frontend: 'Frontend',
    styling: 'Styling',
    backend: 'Backend & APIs',
    database: 'Databases',
    cloud: 'Cloud & DevOps',
  },
  fr: {
    ai: 'IA & Agents',
    automation: 'Automatisation & No-code',
    languages: 'Langages',
    frontend: 'Frontend',
    styling: 'Style',
    backend: 'Backend & API',
    database: 'Bases de données',
    cloud: 'Cloud & DevOps',
  },
  es: {
    ai: 'IA y agentes',
    automation: 'Automatización y no-code',
    languages: 'Lenguajes',
    frontend: 'Frontend',
    styling: 'Estilos',
    backend: 'Backend y APIs',
    database: 'Bases de datos',
    cloud: 'Cloud y DevOps',
  },
  it: {
    ai: 'IA e agenti',
    automation: 'Automazione e no-code',
    languages: 'Linguaggi',
    frontend: 'Frontend',
    styling: 'Stile',
    backend: 'Backend e API',
    database: 'Database',
    cloud: 'Cloud e DevOps',
  },
  de: {
    ai: 'KI & Agenten',
    automation: 'Automatisierung & No-Code',
    languages: 'Sprachen',
    frontend: 'Frontend',
    styling: 'Styling',
    backend: 'Backend & APIs',
    database: 'Datenbanken',
    cloud: 'Cloud & DevOps',
  },
};
