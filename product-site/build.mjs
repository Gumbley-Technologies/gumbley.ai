// Builds the Gumbley AI product site into static files. Node only, no packages.
//
//   node build.mjs             -> dist/          one file per page, clean URLs
//   node build.mjs --preview   -> dist-preview/  every page in one HTML file, routed on the hash
//   ... --out <empty folder>   -> somewhere else
//
// Prices, plans, model names and rates come from content/catalog.json and nowhere else.
import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apps, rings } from './content/apps.mjs';
import { views } from './views.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');
const single = process.argv.includes('--preview');
const catalog = JSON.parse(read('content/catalog.json'));
// The form posts an email address here, so it has to be our own server.
if (catalog.checkoutUrl !== null && !/^\/[\w-]+(\/[\w-]+)*$/.test(catalog.checkoutUrl))
	throw new Error('checkoutUrl must be a path on this site, like /checkout/start');

const login = (single ? 'https://gumbley.ai' : '') + '/oauth/oidc/login';
const path = (id) => (id === 'home' ? '/' : `/${id}`);
// Every link goes through here, so a link to a page that doesn't exist stops the build.
const linked = new Set();
const url = (id) => (linked.add(id), single ? `#${id}` : path(id));
// The logo appears many times on a page, so its gradients and lettering are written once, at the top.
const logo = read('assets/mark.svg').replace(
	'role="img" aria-label="Gumbley AI"',
	'aria-hidden="true"'
);
const defs = logo.match(/<defs>.*?<\/defs>/s)[0];
const mark = logo.replace(defs, '');
// The lettering is drawn, not typed. It takes the colour of the text around it.
const word = read('assets/word.svg');
const box = word.match(/viewBox="([^"]+)"/)[1];
const paints = `<svg class="paints" width="0" height="0" aria-hidden="true">${defs}<symbol id="gb-word" viewBox="${box}">${word.match(/<path.*\/>/s)[0]}</symbol></svg>`;
const brand = () =>
	`<a class="brand" href="${url('home')}" aria-label="Gumbley AI">${mark}<svg class="word" viewBox="${box}" aria-hidden="true"><use href="#gb-word"/></svg></a>`;

// Scenes: {{art:name|Alt text}}. The page carries a still. site.js plays the loop over it.
// Sizes come from the files, so nothing shifts while they load.
const webpSize = (buf) => {
	const kind = buf.toString('latin1', 12, 16);
	if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
	if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
	throw new Error(`Unexpected WebP type ${kind}`);
};
// Shapes go in the stylesheet: the content security policy refuses style attributes.
const shapes = new Map();
const art = (name, alt, eager) => {
	const buf = readFileSync(join(root, `assets/art/${name}.webp`));
	const [w, h] = webpSize(buf);
	shapes.set(name, `.art-${name} {\n\taspect-ratio: ${w} / ${h};\n}\n`);
	const src = single ? `data-still="${name}"` : `src="/_site/art/${name}.webp"`;
	return `<span class="scene art-${name}" data-scene="${name}"><img ${src} width="${w}" height="${h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>`;
};

// The single-file preview carries every still and loop once, as text. site.js unpacks what a page needs.
const pack = (folder, prefix) =>
	readdirSync(join(root, folder))
		.map((f) => {
			const data = readFileSync(join(root, folder, f)).toString('base64');
			return `<script type="text/plain" id="${prefix}-${f.replace(/\.\w+$/, '')}">${data}</script>`;
		})
		.join('\n');

// Each app's icon is one rule in the stylesheet, so a page can show it as often as it likes.
const appIcons = readdirSync(join(root, 'assets/apps')).map((f) => f.replace('.webp', ''));
const bare = apps.filter((a) => a.id !== 'bank-accounts' && !appIcons.includes(a.id));
if (bare.length) throw new Error(`No icon for ${bare.map((a) => a.id).join(', ')}`);
const iconRules = appIcons
	.map(
		(id) =>
			`.app-${id} {\n\tbackground-image: url('${single ? `data:image/webp;base64,${readFileSync(join(root, `assets/apps/${id}.webp`)).toString('base64')}` : `/_site/apps/${id}.webp`}');\n}\n`
	)
	.join('');
// Where each app sits on the wheel.
if (
	rings.flat().sort().join() !==
	apps
		.map((a) => a.id)
		.sort()
		.join()
)
	throw new Error('Every app belongs on the wheel once: see rings in content/apps.mjs');
const seats =
	rings.map((ids, i) => `.ring-${i + 1} {\n\t--seats: ${ids.length};\n}\n`).join('') +
	Array.from(
		{ length: Math.max(...rings.map((ids) => ids.length)) },
		(_, i) => `.ring li:nth-child(${i + 1}) {\n\t--seat: ${i};\n}\n`
	).join('');

const icon = (name) =>
	read(`assets/icons/${name}.svg`)
		.replace(/\s+/g, ' ')
		.replace(/<svg[^>]*>/, '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">')
		.trim();

const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const rates = () =>
	`<div class="tablebox"><table><thead><tr><th>Model</th><th class="num">Input</th><th class="num">Output</th></tr></thead><tbody>${catalog.models
		.map(
			(m) =>
				`<tr><td>${m.name}</td><td class="num">${m.input == null ? 'Not set' : money(m.input)}</td><td class="num">${m.output == null ? 'Not set' : money(m.output)}</td></tr>`
		)
		.join(
			''
		)}</tbody></table></div><p class="quiet small">Per million tokens, in US dollars. A token is about three quarters of an English word.</p>`;

const models =
	() => `<div class="trio">${art('models', 'Three Gumbleys side by side: a small one waving, a tall one in glasses reading, and one inside a little house')}
	<div class="trio-names">${catalog.models.map((m) => `<div><h2 class="h3">${m.name}</h2><p>${m.line}</p><p class="quiet">${m.status}</p></div>`).join('')}</div></div>`;

const parts = { rates, models };

const fill = (html) =>
	html
		.replace(/\{\{include:(\w+)\}\}/g, (_, k) => parts[k]())
		.replace(/\{\{art:([\w-]+)(!?)\|([^}]*)\}\}/g, (_, n, now, alt) => art(n, alt, now))
		.replace(/\{\{url:([\w/-]+)\}\}/g, (_, k) => url(k))
		.replaceAll('{{login}}', login)
		.replaceAll('{{email}}', catalog.contactEmail);

const file = (id, title, desc, more = {}) => ({
	title: `${title} | Gumbley AI`,
	desc,
	html: fill(read(`pages/${id}.html`)),
	...more
});
const PAGES = {
	...views({ art, icon, mark, url, login, catalog, money }),
	models: file('models', 'Models', 'Find out which Gumbley model suits the job.'),
	developers: file('developers', 'Developers', 'Call Gumbley models from your own software.'),
	signup: file('signup', 'Choose a plan', 'Pick a plan and check the total before you pay.', {
		noindex: true
	}),
	billing: file('billing', 'Billing', 'Your plan, credits, payment method and invoices.', {
		noindex: true
	})
};

const NAV = [
	['apps', 'Connected apps'],
	['pricing', 'Pricing'],
	['product', 'Product'],
	['use-cases', 'Use cases'],
	['compare', 'Compare'],
	['partners', 'Partners']
];
const section = (id) => PAGES[id].nav ?? id;

const notice = catalog.preview
	? `<p class="notice">Preview. Gumbley’s texting and app connections are still being built, prices are drafts, and payments are off.</p>`
	: '';

const header = (id) => `${paints}<a class="skip" href="#main-${id}">Skip to content</a>${notice}
<header class="header"><div class="wrap header-in">
	${brand()}
	<nav class="nav" aria-label="Main">${NAV.map(([k, t]) => `<a class="chip" href="${url(k)}" data-nav="${k}"${k === section(id) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
	<div class="header-end"><a class="btn btn-quiet" href="${login}">Log in</a><a class="btn btn-ink" href="${url('signup')}" data-plan="free">Try it free</a>
	<details class="menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary><div>${NAV.map(([k, t]) => `<a href="${url(k)}">${t}</a>`).join('')}<a href="${login}">Log in</a><a href="${url('signup')}" data-plan="free">Try it free</a></div></details></div>
</div></header>`;

const col = (title, links) =>
	`<div><h2>${title}</h2><ul>${links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`;
const footer = `<footer class="footer"><div class="wrap footer-in"><div class="footer-brand">${brand()}<p>Made by <a href="https://gumbleytechnologies.com">Gumbley Technologies</a>.<br>Chat is built on <a href="https://openwebui.com">Open WebUI</a>.<br>App names and logos belong to their owners.</p><button type="button" class="btn motion" data-motion hidden>Pause animations</button></div>
	${col('Product', [
		['What Gumbley does', url('product')],
		['Connected apps', url('apps')],
		['Message Gumbley', url('messaging')],
		['Pricing', url('pricing')]
	])}
	${col('Explore', [
		['Use cases', url('use-cases')],
		['Compare', url('compare')],
		['Partners', url('partners')]
	])}
	${col('Build', [
		['Models', url('models')],
		['Developers', url('developers')]
	])}
	${col('Account', [
		['Log in', login],
		['Choose a plan', url('signup')],
		['Billing', url('billing')]
	])}
	${col('Trust', [
		['AI information', url('ai-information')],
		['Privacy', 'https://gumbleytechnologies.com/privacy'],
		['Contact', `mailto:${catalog.contactEmail}`]
	])}
</div></footer>`;

const publicCatalog = JSON.stringify({ ...catalog, _note: undefined }).replaceAll('<', '\\u003c');

const doc = ({ id, title, desc, css, head = '', body, js }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${desc}">
<meta name="theme-color" content="#FBFCFF" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B1024" media="(prefers-color-scheme: dark)">
${head}
${css}
</head>
<body data-page="${id}">
${body}
<script type="application/json" id="catalog">${publicCatalog}</script>
${js}
</body>
</html>
`;

const css = read('site.css') + [...shapes.values()].join('') + iconRules + seats;

const given = process.argv.indexOf('--out');
const out =
	given > 0 ? resolve(process.argv[given + 1]) : join(root, single ? 'dist-preview' : 'dist');
if (given > 0) {
	// A folder someone names is never cleared, only filled.
	if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} is not empty`);
} else rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

if (single) {
	const inlineCss = css
		.replace(/@font-face\s*\{[^}]*latin-ext[^}]*\}/, '')
		.replace(
			/\/_site\/fonts\/([\w-]+\.woff2)/g,
			(_, f) =>
				`data:font/woff2;base64,${readFileSync(join(root, 'assets/fonts', f)).toString('base64')}`
		);
	const mains = Object.entries(PAGES).map(
		([id, p]) =>
			`<main id="main-${id}" data-view="${id}" data-section="${section(id)}" data-title="${p.title}"${id === 'home' ? '' : ' hidden'}>${p.html}</main>`
	);
	writeFileSync(
		join(out, 'index.html'),
		doc({
			id: 'home',
			title: 'Gumbley AI product site',
			desc: PAGES.home.desc,
			head: '<meta name="claude:search" content="Clickable preview of the Gumbley AI product website: home, product tour, 54 connected apps, pricing, use cases, comparisons, partners, sign-up and billing. Animated 3D scenes of Gumbley, a blue jelly mascot, doing chores. Prices are drafts and payments are off.">',
			css: `<style>${inlineCss}</style>`,
			body: header('home') + mains.join('\n') + footer,
			js: `${pack('assets/art', 'still')}${pack('assets/scenes', 'loop')}<script>${read('site.js')}</script>`
		})
	);
} else {
	for (const [id, p] of Object.entries(PAGES)) {
		const target = join(out, `${id === 'home' ? 'index' : id}.html`);
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(
			target,
			doc({
				id,
				title: p.title,
				desc: p.desc,
				head: `<link rel="icon" href="/_site/icon-48.png" sizes="48x48"><link rel="icon" href="/_site/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/_site/icon-180.png"><link rel="canonical" href="https://gumbley.ai${path(id)}">${p.noindex ? '<meta name="robots" content="noindex">' : ''}`,
				css: '<link rel="preload" href="/_site/fonts/gabarito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/_site/site.css">',
				body: `${header(id)}<main id="main-${id}">${p.html}</main>${footer}`,
				js: '<script src="/_site/site.js" defer></script>'
			})
		);
	}
	cpSync(join(root, 'assets'), join(out, '_site'), { recursive: true });
	writeFileSync(join(out, '_site/site.css'), css);
	cpSync(join(root, 'site.js'), join(out, '_site/site.js'));
}
const lost = [...linked].filter((id) => !PAGES[id]);
if (lost.length) throw new Error(`Links to missing pages: ${lost.join(', ')}`);
console.log(`Built ${Object.keys(PAGES).length} pages into ${out}`);
