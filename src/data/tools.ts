/**
 * The ten tracks. `id` is the URL segment (/articles/tool/claude-code) and the
 * key every article and template joins on.
 */
export interface Tool {
  id: string;
  name: string;
  mark: string;
  blurb: string;
  /** Longer copy used as the meta description on the track page. */
  description: string;
}

export const TOOLS: Tool[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    mark: '01',
    blurb: 'Terminal agent. Long sessions, real repos.',
    description:
      'Notes on running Claude Code against real repositories: keeping long sessions coherent, reviewing agent diffs, and the security pass that goes with them.',
  },
  {
    id: 'claude',
    name: 'Claude',
    mark: '02',
    blurb: 'Chat and artifacts. Where the thinking happens.',
    description:
      'Using Claude for specification, design and data modelling before a single line is generated — and the handoff document that makes the rest cheap.',
  },
  {
    id: 'lovable',
    name: 'Lovable',
    mark: '03',
    blurb: 'Full-stack from a prompt. Fast, opinionated.',
    description:
      'What the Lovable scaffold gives you, what it leaves out, and the twelve minutes of policy work that stand between a demo and something you can publish.',
  },
  {
    id: 'codex',
    name: 'Codex',
    mark: '04',
    blurb: 'Async tasks against a checked-out branch.',
    description:
      'Reviewing work you did not watch happen: a protocol for async agent tasks on a branch that scales past three files.',
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    mark: '05',
    blurb: 'Agent-first IDE with a task surface.',
    description:
      'Delegating the plan as well as the code. What an agent-first editor changes about what you are responsible for.',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    mark: '06',
    blurb: 'Enormous context. Whole-repo reasoning.',
    description:
      'Whole-repository reasoning with an enormous context window, measured rather than assumed — including where attention quietly stops.',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    mark: '07',
    blurb: 'Editor-native. Diffs you actually read.',
    description:
      'Editor-native generation with rules that behave like constraints instead of wishes, and diffs small enough to actually read.',
  },
  {
    id: 'v0',
    name: 'v0',
    mark: '08',
    blurb: 'Interface generation, component by component.',
    description:
      'Taking generated interfaces to production: what to keep, what to delete, and the assumptions that hide in generated markup.',
  },
  {
    id: 'bolt',
    name: 'Bolt',
    mark: '09',
    blurb: 'Browser-side builds, instant preview.',
    description:
      'Browser-side builds with instant preview, and the static output worth keeping once the preview is closed.',
  },
  {
    id: 'replit',
    name: 'Replit',
    mark: '10',
    blurb: 'Prompt to deployed URL in one place.',
    description:
      'Prompt to deployed URL in one place — with rate limits, key rotation and structured logs from the first commit.',
  },
];

export const TOOL_BY_ID = new Map(TOOLS.map((t) => [t.id, t]));

export function toolName(id: string): string {
  return TOOL_BY_ID.get(id)?.name ?? id;
}
