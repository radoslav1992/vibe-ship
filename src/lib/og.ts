import fs from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const FONT_DIR = path.join(process.cwd(), 'src/assets/fonts');

let fontCache: Awaited<ReturnType<typeof loadFonts>> | null = null;

async function loadFonts() {
  const [display, sans, mono] = await Promise.all([
    fs.readFile(path.join(FONT_DIR, 'InstrumentSerif-Regular.ttf')),
    fs.readFile(path.join(FONT_DIR, 'SpaceGrotesk-SemiBold.ttf')),
    fs.readFile(path.join(FONT_DIR, 'JetBrainsMono-Regular.ttf')),
  ]);
  return [
    { name: 'Instrument Serif', data: display, weight: 400 as const, style: 'normal' as const },
    { name: 'Space Grotesk', data: sans, weight: 600 as const, style: 'normal' as const },
    { name: 'JetBrains Mono', data: mono, weight: 400 as const, style: 'normal' as const },
  ];
}

export interface OgInput {
  /** Small uppercase line above the title, e.g. "Claude Code · Security". */
  eyebrow: string;
  title: string;
  /** Bottom-right meta line, e.g. "14 min · 2026-07-24". */
  footnote?: string;
  /** Dark variant is used for templates so scan results read as terminal output. */
  variant?: 'paper' | 'ink';
}

const PAPER = '#F5F2EB';
const INK = '#16130F';
const ACCENT = '#B8380D';
const FAINT = '#A0968A';

/** Title sizing: long headlines step down so they always fit the card. */
function titleSize(title: string): number {
  if (title.length > 92) return 54;
  if (title.length > 66) return 62;
  if (title.length > 44) return 72;
  return 84;
}

export async function renderOg({
  eyebrow,
  title,
  footnote,
  variant = 'paper',
}: OgInput): Promise<Buffer> {
  fontCache ??= await loadFonts();

  const bg = variant === 'ink' ? INK : PAPER;
  const fg = variant === 'ink' ? PAPER : INK;
  const accent = variant === 'ink' ? '#C9863F' : ACCENT;
  const faint = variant === 'ink' ? 'rgba(245,242,235,0.45)' : FAINT;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: 1200,
          height: 630,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: bg,
          padding: '62px 72px',
          position: 'relative',
        },
        children: [
          // Hairline rule down the left edge, as on the site.
          {
            type: 'div',
            props: {
              style: {
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 10,
                backgroundColor: accent,
                display: 'flex',
              },
            },
          },
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'column' },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      fontFamily: 'Space Grotesk',
                      fontSize: 24,
                      letterSpacing: 4,
                      textTransform: 'uppercase',
                      color: accent,
                      display: 'flex',
                    },
                    children: eyebrow,
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontFamily: 'Instrument Serif',
                      fontSize: titleSize(title),
                      lineHeight: 1.04,
                      letterSpacing: -2,
                      color: fg,
                      marginTop: 28,
                      display: 'flex',
                      maxWidth: 1000,
                    },
                    children: title,
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                borderTop: `1px solid ${variant === 'ink' ? 'rgba(245,242,235,0.2)' : '#DCD5C7'}`,
                paddingTop: 24,
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: { display: 'flex', alignItems: 'center' },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontFamily: 'Instrument Serif',
                            fontSize: 38,
                            color: fg,
                            display: 'flex',
                          },
                          children: 'VibeShip',
                        },
                      },
                      {
                        type: 'div',
                        props: {
                          style: {
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: '#D9420F',
                            marginLeft: 12,
                            display: 'flex',
                          },
                        },
                      },
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontFamily: 'JetBrains Mono',
                      fontSize: 20,
                      color: faint,
                      display: 'flex',
                    },
                    children: footnote ?? 'vibeship.dev',
                  },
                },
              ],
            },
          },
        ],
      },
    },
    { width: 1200, height: 630, fonts: fontCache },
  );

  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return Buffer.from(png);
}
