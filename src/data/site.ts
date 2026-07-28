/**
 * Single source of truth for site-wide metadata: titles, descriptions,
 * structured data and the machine-readable endpoints all read from here.
 */
export const SITE = {
  name: 'VibeShip',
  /** Used as the default <title> on the homepage. */
  title: 'VibeShip — ship it with the model, keep it after the demo',
  tagline: 'Ten tools · one method',
  description:
    'Working notes on building real software with AI coding tools — written per tool, because Claude Code and Lovable fail in completely different ways. Every template is scanned before it is published.',
  shortDescription:
    'Working notes on building real software with AI coding tools. One person, ten tools, everything scanned.',
  locale: 'en',
  localeIETF: 'en-GB',
  themeColor: '#f5f2eb',
  /** Overridden per-environment by SITE_URL; see astro.config.mjs. */
  defaultOrigin: 'https://vibeship.dev',
  license: 'CC BY-SA 4.0 for course material; all other text © Radoslav Dodnikov',
  copyright: '© 2026 Radoslav Dodnikov · opinions are mine, corrections are dated',
  buildNote: 'Built static · deployed on push · scanned on publish',
} as const;

export const AUTHOR = {
  name: 'Radoslav Dodnikov',
  jobTitle: 'Senior AI data engineer',
  bio: 'Senior AI data engineer, PhD candidate in computer science, and instructor in generative AI and natural language processing.',
  location: 'Sofia, Bulgaria',
  email: 'hello@vibeship.dev',
  linkedin: 'https://www.linkedin.com/in/radoslav-dodnikov',
  github: 'https://github.com/radoslav1992',
  knowsAbout: [
    'AI coding assistants',
    'Retrieval-augmented generation',
    'Application security review',
    'Software engineering education',
  ],
} as const;

/** Editorial topics used to file articles. `All` is the unfiltered view. */
export const TOPICS = [
  'Security',
  'Prompting',
  'Architecture',
  'Debugging',
  'Cost',
  'Databases',
  'Workflow',
  'Case study',
] as const;

export type Topic = (typeof TOPICS)[number];

export function topicSlug(topic: string): string {
  return topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
