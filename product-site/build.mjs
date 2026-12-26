// Builds the Gumbley AI product site into static files. Node only, no packages.
//
//   node build.mjs             -> dist/          one file per page, clean URLs
//   node build.mjs --preview   -> dist-preview/  every page in one HTML file, routed on the hash
//
// Prices, plans, model names and rates come from content/catalog.json and nowhere else.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');
const single = process.argv.includes('--preview');
const catalog = JSON.parse(read('content/catalog.json'));

const PAGES = {
	home: [
		'/',
		'Gumbley AI',
		'Hand the small jobs to Gumbley AI: writing, reading, planning and looking things up. You check the work before you use it.'
	],
	chat: [
		'/chat',
		'Chat | Gumbley AI',
		'Ask questions, upload files and search the web in one chat app.'
	],
	assistant: [
		'/assistant',
		'Gumbley, the assistant | Gumbley AI',
		'A personal assistant in development at Gumbley AI. It asks before it acts.'
	],
	models: ['/models', 'Models | Gumbley AI', 'Find out which Gumbley model suits the job.'],
	developers: [
		'/developers',
		'Developers | Gumbley AI',
		'Call Gumbley models from your own software.'
	],
	business: [
		'/business',
		'Business | Gumbley AI',
		'One Gumbley AI plan for everyone you work with.'
	],
	pricing: ['/pricing', 'Pricing | Gumbley AI', 'Compare Gumbley AI plans and API rates.'],
	signup: [
		'/signup',
		'Choose a plan | Gumbley AI',
		'Pick a plan and check the total before you pay.'
	],
	billing: ['/billing', 'Billing | Gumbley AI', 'Your plan, usage, payment method and invoices.']
};

const login = (single ? 'https://gumbley.ai' : '') + '/oauth/oidc/login';
const url = (id) => (single ? `#${id}` : PAGES[id][0]);
const mark = read('assets/mark.svg').replace(
	'role="img" aria-label="Gumbley AI"',
	'aria-hidden="true"'
);

// Scenes: {{art:name|Alt text}}. The page carries a still. site.js plays the loop over it.
// Sizes come from the files, so nothing shifts while they load.
const webpSize = (buf) => {
	const kind = buf.toString('latin1', 12, 16);
	if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
	if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
	throw new Error(`Unexpected WebP type ${kind}`);
};
const art = (name, alt, eager) => {
	const buf = readFileSync(join(root, `assets/art/${name}.webp`));
	const [w, h] = webpSize(buf);
	const src = single
		? `data:image/webp;base64,${buf.toString('base64')}`
		: `/_site/art/${name}.webp`;
	return `<span class="scene art-${name}" data-scene="${name}" style="aspect-ratio:${w}/${h}"><img src="${src}" width="${w}" height="${h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>`;
};

// The single-file preview carries every loop as text, which is only decoded when it plays.
const loops = () =>
	readdirSync(join(root, 'assets/scenes'))
		.map((f) => {
			const data = readFileSync(join(root, 'assets/scenes', f)).toString('base64');
			return `<script type="text/plain" id="loop-${f.slice(0, -4)}">${data}</script>`;
		})
		.join('\n');

const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const per = (p) => (p.perSeat ? 'per person a month' : 'a month');

const PLAN_ART = { personal: 'one', plus: 'plus', team: 'team' };
const planPanel = () =>
	`<div class="plans">${catalog.plans
		.map(
			(p) => `<section class="plan plan-${p.id}">
	<div class="plan-art">${art(PLAN_ART[p.id], '')}</div>
	<h3 class="h3">${p.name}</h3>
	<p class="quiet">${p.for}</p>
	<p class="price"><span data-price="${p.id}">${money(p.monthly)}</span> <small>${per(p)}</small></p>
	<a class="btn btn-lg ${p.featured ? 'btn-primary' : ''}" href="{{url:signup}}" data-plan="${p.id}">Choose ${p.name}</a>
	<ul class="ticks">${p.points.map((x) => `<li>${x}</li>`).join('')}</ul>
</section>`
		)
		.join('')}</div>`;

const rates = () =>
	`<div class="tablebox"><table><thead><tr><th>Model</th><th class="num">Input</th><th class="num">Output</th></tr></thead><tbody>${catalog.models
		.map(
			(m) =>
				`<tr><td>${m.name}</td><td class="num">${m.input == null ? 'Not set' : money(m.input)}</td><td class="num">${m.output == null ? 'Not set' : money(m.output)}</td></tr>`
		)
		.join(
			''
		)}</tbody></table></div><p class="quiet small">Per million tokens, in Canadian dollars. A token is about three quarters of an English word.</p>`;

const models =
	() => `<div class="trio">${art('models', 'Three Gumbleys side by side: a small one waving, a tall one in glasses reading, and one inside a little house')}
	<div class="trio-names">${catalog.models.map((m) => `<div><h3 class="h3">${m.name}</h3><p>${m.line}</p><p class="quiet">${m.status}</p></div>`).join('')}</div></div>`;

const parts = { planPanel, rates, models };

const fill = (html) =>
	html
		.replace(/\{\{include:(\w+)\}\}/g, (_, k) => parts[k]())
		.replace(/\{\{art:([\w-]+)(!?)\|([^}]*)\}\}/g, (_, n, now, alt) => art(n, alt, now))
		.replace(/\{\{url:(\w+)\}\}/g, (_, k) => url(k))
		.replaceAll('{{login}}', login)
		.replaceAll('{{email}}', catalog.contactEmail);

const NAV = [
	['chat', 'Chat'],
	['assistant', 'Assistant'],
	['models', 'Models'],
	['developers', 'Developers'],
	['business', 'Business'],
	['pricing', 'Pricing']
];

const notice = catalog.preview
	? `<p class="notice">Preview. Prices, limits and model names are drafts, and payments are off.</p>`
	: '';

const header = (id) => `<a class="skip" href="#main-${id}">Skip to content</a>${notice}
<header class="header"><div class="wrap header-in">
	<a class="brand" href="${url('home')}">${mark}<span>Gumbley AI</span></a>
	<nav class="nav" aria-label="Main">${NAV.map(([k, t]) => `<a class="chip" href="${url(k)}" data-nav="${k}"${k === id ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
	<div class="header-end"><a class="btn btn-quiet" href="${login}">Log in</a><a class="btn btn-ink" href="${url('signup')}">Get started</a>
	<details class="menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary><div>${NAV.map(([k, t]) => `<a href="${url(k)}">${t}</a>`).join('')}<a href="${url('signup')}">Get started</a></div></details></div>
</div></header>`;

const col = (title, links) =>
	`<div><h2>${title}</h2><ul>${links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`;
const footer = `<footer class="footer"><div class="wrap footer-in"><div class="footer-brand"><a class="brand" href="${url('home')}">${mark}<span>Gumbley AI</span></a><p>Made by <a href="https://gumbleytechnologies.com">Gumbley Technologies</a>.<br>Chat is built on <a href="https://openwebui.com">Open WebUI</a>.</p><button type="button" class="btn motion" data-motion hidden>Pause animations</button></div>
	${col('Product', [
		['Chat', url('chat')],
		['Assistant', url('assistant')],
		['Business', url('business')],
		['Pricing', url('pricing')]
	])}
	${col('Build', [
		['Models', url('models')],
		['Developers', url('developers')]
	])}
	${col('Account', [
		['Log in', login],
		['Get started', url('signup')],
		['Billing', url('billing')]
	])}
	${col('Company', [
		['Contact', `mailto:${catalog.contactEmail}`],
		['Privacy', 'https://gumbleytechnologies.com/privacy']
	])}
</div></footer>`;

const publicCatalog = JSON.stringify({ ...catalog, _note: undefined }).replaceAll('<', '\\u003c');

const doc = ({ title, desc, css, head = '', body, js }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${desc}">
<meta name="theme-color" content="#FCFCFC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141715" media="(prefers-color-scheme: dark)">
${head}
${css}
</head>
<body>
${body}
<script type="application/json" id="catalog">${publicCatalog}</script>
${js}
</body>
</html>
`;

const out = join(root, single ? 'dist-preview' : 'dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

if (single) {
	const css = read('site.css')
		.replace(/@font-face\s*\{[^}]*latin-ext[^}]*\}/, '')
		.replace(
			/\/_site\/fonts\/([\w-]+\.woff2)/g,
			(_, f) =>
				`data:font/woff2;base64,${readFileSync(join(root, 'assets/fonts', f)).toString('base64')}`
		);
	const views = Object.keys(PAGES).map(
		(id) =>
			`<main id="main-${id}" data-view="${id}" data-title="${PAGES[id][1]}"${id === 'home' ? '' : ' hidden'}>${fill(read(`pages/${id}.html`))}</main>`
	);
	writeFileSync(
		join(out, 'index.html'),
		doc({
			title: 'Gumbley AI product site',
			desc: PAGES.home[2],
			head: '<meta name="claude:search" content="Clickable preview of the Gumbley AI product website: home, chat, assistant, models, developers, business, pricing, plan sign-up and billing. Animated 3D scenes of a sugar-coated green gumdrop character doing chores. Prices are drafts and payments are off.">',
			css: `<style>${css}</style>`,
			body: header('home') + views.join('\n') + footer,
			js: `${loops()}<script>${read('site.js')}</script>`
		})
	);
} else {
	for (const [id, [path, title, desc]] of Object.entries(PAGES)) {
		const name = path === '/' ? 'index' : path.slice(1);
		writeFileSync(
			join(out, `${name}.html`),
			doc({
				title,
				desc,
				head: `<link rel="icon" href="/_site/mark.svg" type="image/svg+xml"><link rel="canonical" href="https://gumbley.ai${path}">${id === 'billing' || id === 'signup' ? '<meta name="robots" content="noindex">' : ''}`,
				css: '<link rel="preload" href="/_site/fonts/gabarito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/_site/site.css">',
				body: `${header(id)}<main id="main-${id}">${fill(read(`pages/${id}.html`))}</main>${footer}`,
				js: '<script src="/_site/site.js" defer></script>'
			})
		);
	}
	cpSync(join(root, 'assets'), join(out, '_site'), { recursive: true });
	cpSync(join(root, 'site.css'), join(out, '_site/site.css'));
	cpSync(join(root, 'site.js'), join(out, '_site/site.js'));
}
console.log(`Built ${Object.keys(PAGES).length} pages into ${out}`);
