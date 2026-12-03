// Renders a 1200x630 social image. Satori turns real Cormorant glyphs into SVG paths,
// sharp rasterizes the result, so no system font and no browser are involved.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

const font = (weight, style) =>
  readFileSync(
    join(process.cwd(), 'node_modules/@fontsource/cormorant-garamond/files', `cormorant-garamond-latin-${weight}-${style}.woff`),
  );

const fonts = [
  { name: 'Cormorant', data: font(500, 'normal'), weight: 500, style: 'normal' },
  { name: 'Cormorant', data: font(500, 'italic'), weight: 500, style: 'italic' },
];

const box = (style, children) => ({ type: 'div', props: { style, children } });

const signature = () =>
  box({ display: 'flex', flexDirection: 'column' }, [
    box({ width: 64, height: 1, background: '#C49A4A', marginBottom: 18 }),
    box({ fontStyle: 'italic', fontSize: 36, color: '#0E3B43' }, 'Richard Ertl'),
  ]);

/** A picture from public/, as a PNG data URI with its size scaled to the given width. */
async function embed(publicPath, width) {
  const image = sharp(join(process.cwd(), 'public', publicPath)).resize({ width: width * 2 });
  const { data, info } = await image.png().toBuffer({ resolveWithObject: true });
  return { src: `data:image/png;base64,${data.toString('base64')}`, width, height: Math.round((info.height / info.width) * width) };
}

/** @returns {Promise<Uint8Array<ArrayBuffer>>} */
export async function socialImage({ title, kicker, subtitle, picture }) {
  const shot = picture && (await embed(picture, 500));
  const text = box({ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }, [
    box({ display: 'flex', flexDirection: 'column' }, [
      box({ fontStyle: 'italic', fontSize: 36, color: '#8A5510', marginBottom: 18 }, kicker),
      box({ fontSize: title.length > 52 ? 76 : 88, lineHeight: 1.04, letterSpacing: -1, color: '#0E3B43', textWrap: 'balance' }, title),
      ...(subtitle ? [box({ fontSize: 40, lineHeight: 1.15, color: '#29221B', marginTop: 22, textWrap: 'balance' }, subtitle)] : []),
    ]),
    signature(),
  ]);
  const svg = await satori(
    box(
      { width: 1200, height: 630, display: 'flex', flexDirection: 'column', background: '#F7F3EA', fontFamily: 'Cormorant' },
      [
        box({ height: 16, background: '#0E3B43', borderBottom: '2px solid #C49A4A' }),
        box({ flex: 1, display: 'flex', alignItems: 'stretch', gap: 56, padding: '64px 84px 58px' }, [
          text,
          ...(shot
            ? [
                box({ display: 'flex', alignItems: 'center' }, [
                  {
                    type: 'img',
                    props: { src: shot.src, width: shot.width, height: shot.height, style: { border: '1px solid #C49A4A', boxShadow: '0 12px 28px rgba(14,59,67,.16)' } },
                  },
                ]),
              ]
            : []),
        ]),
      ],
    ),
    { width: 1200, height: 630, fonts },
  );
  return new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer());
}
