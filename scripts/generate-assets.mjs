// Generates all raster brand/SEO assets from source files using sharp.
//
//   node scripts/generate-assets.mjs
//
// Outputs to /public:
//   favicon.svg          branded monogram (scalable)
//   favicon-32.png       raster favicon fallback
//   apple-touch-icon.png 180x180 iOS home-screen icon
//   icon-192.png         PWA manifest icon
//   icon-512.png         PWA manifest icon (maskable-safe padding)
//   og.png               1200x630 social share card (with portrait)
//   portrait-512.jpg     square portrait for schema.org / social

import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const pub = resolve(root, 'public');
const portraitSrc = resolve(root, 'src/assets/portrait.jpg');

// ---- Brand palette (dark theme tokens from src/styles/global.css) ----------
const GROUND = '#040404';
const TEXT = '#feffff';
const SOFT = '#c3c4c4';
const DIM = '#969797';
const LINE = '#242525';
const GREEN = '#1fe05a';
const BLUE = '#3d8bff';
const ORANGE = '#ff8a4c';
// SVG text is drawn with installed fonts, so og.png needs Maple Mono installed
// (https://github.com/subframe7536/maple-font). The icons use outlines and do not.
const MONO = "'Maple Mono NF CN', 'Maple Mono NF', 'Maple Mono', monospace";

// ---- Monogram (favicon + app icons) ---------------------------------------
// "❯" and "R" outlines from Maple Mono Bold (SIL OFL 1.1), y axis pointing up.
const PROMPT = 'M97 0 332 365 97 730H265L500 363L265 0Z';
const LETTER =
	'M206 414H319Q342 414 362.5 420.0Q383 426 398.5 438.5Q414 451 422.5 469.5Q431 488 431 513Q431 563 398.5 587.5Q366 612 319 612H253Q229 612 217.5 600.0Q206 588 206 565ZM206 296V56Q206 23 189.5 6.5Q173 -10 139 -10Q106 -10 90.0 6.5Q74 23 74 56V636Q74 684 97.0 707.0Q120 730 168 730H319Q368 730 412.5 716.0Q457 702 491.0 674.5Q525 647 544.5 606.5Q564 566 564 513Q564 474 553.0 441.5Q542 409 522.5 384.0Q503 359 476.0 341.0Q449 323 417 313L537 70Q558 30 545.5 10.0Q533 -10 485 -10Q461 -10 443.5 -2.0Q426 6 414 31L286 296Z';

const monogram = (size, radius) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 256 256">
  <rect width="256" height="256" rx="${radius}" fill="${GROUND}"/>
  <g transform="translate(33 187) scale(0.164 -0.164)">
    <path d="${PROMPT}" fill="${GREEN}"/>
    <path transform="translate(560 0)" d="${LETTER}" fill="${TEXT}"/>
  </g>
</svg>`;

// Browser favicon: rounded, scalable.
writeFileSync(resolve(pub, 'favicon.svg'), monogram(256, 56));

// ---- OG card background ----------------------------------------------------
// One still frame of the homepage character field (src/components/CharacterField.astro).
const field = (width, height) => {
	const marks = ' ..::-=+*#%@';
	const cells = [];
	for (let row = 0; row * 18 < height; row++) {
		for (let column = 0; column * 10 < width; column++) {
			const x = column / 13.5;
			const y = row / 5.6;
			const bend = Math.sin(x * 0.55) * 1.5 + Math.sin(x * 0.21) * 2.1;
			const level =
				(Math.sin(y * 1.25 + bend) * 0.5 + 0.5) * 0.72 +
				(Math.sin(x * 0.8 - y * 0.6) * 0.5 + 0.5) * 0.28;
			const mark = Math.min(Math.floor(level ** 1.7 * marks.length), marks.length - 1);
			if (mark < 1) continue;
			const fill =
				level > 0.955 ? ORANGE : Math.sin(x * 0.3 + y * 0.35) > -0.2 ? GREEN : BLUE;
			const opacity = (0.1 + 0.55 * level * level).toFixed(2);
			cells.push(
				`<text x="${column * 10}" y="${row * 18 + 14}" fill="${fill}" opacity="${opacity}">${marks[mark]}</text>`,
			);
		}
	}
	return `<g font-family="${MONO}" font-weight="700" font-size="14">${cells.join('')}</g>`;
};

const PORTRAIT = { size: 268, left: 838, top: 181 };

const ogBg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><clipPath id="desk"><rect x="772" y="60" width="400" height="510" rx="24"/></clipPath></defs>
  <rect width="1200" height="630" fill="${GROUND}"/>

  <g clip-path="url(#desk)">
    <rect x="772" y="60" width="400" height="510" fill="#111111"/>
    <g transform="translate(772 60)">${field(400, 510)}</g>
  </g>
  <rect x="772" y="60" width="400" height="510" rx="24" fill="none" stroke="${LINE}"/>
  <rect x="${PORTRAIT.left - 18}" y="${PORTRAIT.top - 18}" width="${PORTRAIT.size + 36}" height="${PORTRAIT.size + 36}" rx="26" fill="${GROUND}" stroke="#333434"/>

  <g font-family="${MONO}">
    <text x="60" y="112" font-size="20" fill="${GREEN}">❯ <tspan fill="${SOFT}">AVAILABLE FOR SELECT WORK</tspan></text>
    <g font-weight="700" font-size="92" letter-spacing="-4" fill="${TEXT}">
      <text x="56" y="232">Rajesh</text>
      <text x="56" y="330">Pandey</text>
    </g>
    <text x="60" y="396" font-size="30" fill="${GREEN}">Lead Technical Engineer</text>
    <g font-size="21" fill="${SOFT}">
      <text x="60" y="448">Cloud architecture, backend services, and the mobile</text>
      <text x="60" y="480">apps behind healthcare platforms.</text>
    </g>
    <text x="60" y="558" font-size="20" fill="${DIM}">rajeshpandey.dev</text>
  </g>
</svg>`;

async function run() {
	// App icons + favicon fallback (flatten onto the ground colour so iOS/Android show no transparency).
	const icon = (size, radius) =>
		sharp(Buffer.from(monogram(size, radius))).png();

	await icon(32, 56).resize(32, 32).toFile(resolve(pub, 'favicon-32.png'));
	await icon(180, 40).resize(180, 180).flatten({ background: GROUND }).toFile(resolve(pub, 'apple-touch-icon.png'));
	await icon(192, 44).resize(192, 192).flatten({ background: GROUND }).toFile(resolve(pub, 'icon-192.png'));
	// Maskable: extra safe-zone padding so platform masks don't clip the glyph.
	await icon(512, 96).resize(512, 512).flatten({ background: GROUND }).toFile(resolve(pub, 'icon-512.png'));

	// Square portrait for schema.org / fallback social use (color, optimized).
	await sharp(portraitSrc)
		.rotate()
		.resize(512, 512, { fit: 'cover', position: 'centre' })
		.jpeg({ quality: 82, mozjpeg: true })
		.toFile(resolve(pub, 'portrait-512.jpg'));

	// Square portrait source imported by the home page <Image> so Astro can emit
	// crisp, non-distorted, retina-density avatars from a pre-cropped square.
	await sharp(portraitSrc)
		.rotate()
		.resize(600, 600, { fit: 'cover', position: 'centre' })
		.jpeg({ quality: 84, mozjpeg: true })
		.toFile(resolve(root, 'src/assets/portrait-square.jpg'));

	// Rounded portrait for the card, framed as it is on the homepage.
	const { size, left, top } = PORTRAIT;
	const mask = Buffer.from(
		`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="14" fill="#fff"/></svg>`,
	);
	const portrait = await sharp(portraitSrc)
		.rotate()
		.resize(size, size, { fit: 'cover', position: 'centre' })
		.composite([{ input: mask, blend: 'dest-in' }])
		.png()
		.toBuffer();

	await sharp(Buffer.from(ogBg))
		.composite([{ input: portrait, left, top }])
		.png()
		.toFile(resolve(pub, 'og.png'));

	console.log('✓ generated favicon.svg, favicon-32, apple-touch-icon, icon-192, icon-512, og.png, portrait-512.jpg');
}

run().catch((err) => {
	console.error(err);
	process.exit(1);
});
