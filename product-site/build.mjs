// Builds the Gumbley AI product site into static files. Node only, no packages.
//
//   node build.mjs             -> dist/          one file per page, clean URLs
//   node build.mjs --preview   -> dist-preview/  every page in one HTML file, routed on the hash
//
// Prices, plans, model names and rates come from content/catalog.json and nowhere else.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');
const single = process.argv.includes('--preview');
const catalog = JSON.parse(read('content/catalog.json'));

const PAGES = {
	home: ['/', 'Gumbley AI', 'Chat, documents and research in one app, with a choice of models and an API.'],
	pricing: ['/pricing', 'Pricing | Gumbley AI', 'Compare Gumbley AI plans and API rates.'],
	models: ['/models', 'Models and API | Gumbley AI', 'Pick a Gumbley model and call it from your own software.'],
	assistant: ['/assistant', 'Gumbley, the assistant | Gumbley AI', 'A personal assistant in development at Gumbley AI.'],
	signup: ['/signup', 'Choose a plan | Gumbley AI', 'Pick a plan and check the total before you pay.'],
	billing: ['/billing', 'Billing | Gumbley AI', 'Your plan, usage, payment method and invoices.']
};

const login = (single ? 'https://gumbley.ai' : '') + '/oauth/oidc/login';
const url = (id) => (single ? `#${id}` : PAGES[id][0]);
const mark = read('assets/mark.svg').replace('role="img" aria-label="Gumbley AI"', 'aria-hidden="true"');

// The helper itself. Gradients need unique ids, since a page can show it more than once.
let drops = 0;
const gumbley = (cls = '') => {
	const g = `drop${++drops}`;
	return `<svg class="gumbley ${cls}" viewBox="0 0 240 232" aria-hidden="true"><defs><radialGradient id="${g}" cx=".36" cy=".22" r=".95"><stop offset="0" stop-color="#5FD98C"/><stop offset=".45" stop-color="#17A854"/><stop offset="1" stop-color="#0A7238"/></radialGradient></defs><path d="M20 184C26 92 50 16 120 16s94 76 100 168c1 22-14 40-36 40H56c-22 0-37-18-36-40Z" fill="url(#${g})"/><ellipse cx="86" cy="62" rx="20" ry="11" transform="rotate(-42 86 62)" fill="#fff" opacity=".34"/><g class="eyes"><g fill="#0C1F14"><ellipse cx="94" cy="122" rx="10" ry="14"/><ellipse cx="146" cy="122" rx="10" ry="14"/></g><g fill="#fff"><circle cx="97.5" cy="116.5" r="3.6"/><circle cx="149.5" cy="116.5" r="3.6"/></g></g><path d="M108 148q12 10 24 0" fill="none" stroke="#0C1F14" stroke-width="5" stroke-linecap="round"/></svg>`;
};

const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const per = (p) => (p.perSeat ? 'per person a month' : 'a month');

const planPanel = () => `<div class="plans">${catalog.plans
	.map(
		(p) => `<section class="plan">
	<h3 class="card-title">${p.name}</h3>
	<p class="muted">${p.for}</p>
	<p class="price"><span data-price="${p.id}">${money(p.monthly)}</span> <small>${per(p)}</small></p>
	<a class="btn btn-lg ${p.featured ? 'btn-primary' : ''}" href="{{url:signup}}" data-plan="${p.id}">Choose ${p.name}</a>
	<ul class="ticks">${p.points.map((x) => `<li>${x}</li>`).join('')}</ul>
</section>`
	)
	.join('')}</div>`;

const planLines = () => catalog.plans
	.map((p) => `<a class="planline" href="{{url:signup}}" data-plan="${p.id}"><span class="row-title">${p.name}</span><span class="muted">${p.for}</span><span class="planline-price"><b>${money(p.monthly)}</b> ${per(p)}</span></a>`)
	.join('');

const rates = () => `<div class="table-wrap"><table><thead><tr><th>Model</th><th class="num">Input</th><th class="num">Output</th></tr></thead><tbody>${catalog.models
	.map((m) => `<tr><td>${m.name}</td><td class="num">${m.input == null ? 'Not set' : money(m.input)}</td><td class="num">${m.output == null ? 'Not set' : money(m.output)}</td></tr>`)
	.join('')}</tbody></table></div><p class="helper">Per million tokens, in Canadian dollars. A token is about three quarters of an English word.</p>`;

const modelTabs = () => `<div class="picker" data-picker>
	<div class="picker-list" role="group" aria-label="Models">${catalog.models
		.map((m, i) => `<button type="button" aria-pressed="${i === 0}" data-pick="${m.id}"><b>${m.name}</b><span>${m.line}</span></button>`)
		.join('')}</div>
	${catalog.models.map((m, i) => `<div class="picker-body" data-panel="${m.id}" ${i ? 'hidden' : ''}><p>${m.body}</p><p class="status">${m.status}</p></div>`).join('')}
</div>`;

const parts = { planPanel, planLines, rates, modelTabs, gumbley: () => gumbley(), mark: () => mark };

const fill = (html) =>
	html
		.replace(/\{\{include:(\w+)\}\}/g, (_, k) => parts[k]())
		.replace(/\{\{url:(\w+)\}\}/g, (_, k) => url(k))
		.replaceAll('{{login}}', login)
		.replaceAll('{{email}}', catalog.contactEmail);

const NAV = [['assistant', 'Assistant'], ['models', 'Models and API'], ['pricing', 'Pricing']];

const notice = catalog.preview
	? `<p class="notice">Preview. Prices, limits and model names are drafts, and payments are off.</p>`
	: '';

const header = (id) => `<a class="skip" href="#main-${id}">Skip to content</a>${notice}
<header class="header"><div class="container header-in">
	<a class="brand" href="${url('home')}">${mark}<span>Gumbley AI</span></a>
	<nav class="nav" aria-label="Main">${NAV.map(([k, t]) => `<a class="chip" href="${url(k)}" data-nav="${k}"${k === id ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
	<div class="header-end"><a class="btn" href="${login}">Log in</a>
	<details class="menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary><div>${NAV.map(([k, t]) => `<a href="${url(k)}">${t}</a>`).join('')}</div></details></div>
</div></header>`;

const footer = `<footer class="container footer"><div><a class="brand" href="${url('home')}">${mark}<span>Gumbley AI</span></a><p>Made by <a href="https://gumbleytechnologies.com">Gumbley Technologies</a></p></div>
	<nav aria-label="Footer">${NAV.map(([k, t]) => `<a href="${url(k)}">${t}</a>`).join('')}<a href="${url('billing')}">Billing</a><a href="mailto:${catalog.contactEmail}">Contact</a><a href="https://gumbleytechnologies.com/privacy">Privacy</a></nav>
	<p>Chat is built on <a href="https://openwebui.com">Open WebUI</a></p></footer>`;

const publicCatalog = JSON.stringify({ ...catalog, _note: undefined }).replaceAll('<', '\\u003c');

const doc = ({ title, desc, css, head = '', body, js }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${desc}">
<meta name="theme-color" content="#FCFCFC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#151816" media="(prefers-color-scheme: dark)">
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
	const font = readFileSync(join(root, 'assets/fonts/hanken-grotesk-latin-wght-normal.woff2')).toString('base64');
	const css = read('site.css')
		.replace(/@font-face\s*\{[^}]*latin-ext[^}]*\}/, '')
		.replace('/_site/fonts/hanken-grotesk-latin-wght-normal.woff2', `data:font/woff2;base64,${font}`);
	const views = Object.keys(PAGES).map((id) => `<main id="main-${id}" data-view="${id}" data-title="${PAGES[id][1]}"${id === 'home' ? '' : ' hidden'}>${fill(read(`pages/${id}.html`))}</main>`);
	writeFileSync(join(out, 'index.html'), doc({
		title: 'Gumbley AI product site',
		desc: PAGES.home[2],
		head: '<meta name="claude:search" content="Clickable preview of the Gumbley AI product website: landing page, pricing, models and API, assistant, plan sign-up and billing. Light and dark, green gumdrop logo and character. Prices are drafts and payments are off.">',
		css: `<style>${css}</style>`,
		body: header('home') + views.join('\n') + footer,
		js: `<script>${read('site.js')}</script>`
	}));
} else {
	for (const [id, [path, title, desc]] of Object.entries(PAGES)) {
		const name = path === '/' ? 'index' : path.slice(1);
		writeFileSync(join(out, `${name}.html`), doc({
			title, desc,
			head: `<link rel="icon" href="/_site/mark.svg" type="image/svg+xml"><link rel="canonical" href="https://gumbley.ai${path}">${id === 'billing' || id === 'signup' ? '<meta name="robots" content="noindex">' : ''}`,
			css: '<link rel="preload" href="/_site/fonts/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/_site/site.css">',
			body: `${header(id)}<main id="main-${id}">${fill(read(`pages/${id}.html`))}</main>${footer}`,
			js: '<script src="/_site/site.js" defer></script>'
		}));
	}
	cpSync(join(root, 'assets'), join(out, '_site'), { recursive: true });
	cpSync(join(root, 'site.css'), join(out, '_site/site.css'));
	cpSync(join(root, 'site.js'), join(out, '_site/site.js'));
}
console.log(`Built ${Object.keys(PAGES).length} pages into ${out}`);
