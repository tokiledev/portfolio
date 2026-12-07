// Page titles and descriptions, shared by the app (usePageMeta) and the
// build script that writes a static HTML file per case study, so both say the
// same thing. Descriptions stay under 160 characters.

export const SITE_URL = 'https://tokiledev.github.io/portfolio';

export const HOME_META = {
  title: 'Ahmad Touqeer | Freelance AI Engineer in Paris',
  description:
    'Freelance AI engineer in Paris. I build AI agents, RAG pipelines, n8n automations and full-stack websites. Past work for Allianz, Havas and Sopra Steria.',
};

/** A client-site case study. */
export function caseStudyMeta(title: string, industry: string) {
  return {
    title: `${title} website case study | Ahmad Touqeer`,
    description: `${title} (${industry}): how I built the frontend, backend and database of the site, with screenshots of the full page.`,
  };
}
