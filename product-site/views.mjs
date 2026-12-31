// Lays out every generated page. Words come from content/, prices from content/catalog.json.
import { apps, categories, outcomes, rings } from './content/apps.mjs';
import {
	channels,
	chips,
	compares,
	controls,
	credits,
	features,
	feed,
	months,
	trades,
	useCases,
	work
} from './content/pages.mjs';

export const views = ({ art, icon, mark, url, login, catalog, money }) => {
	const byId = Object.fromEntries(apps.map((a) => [a.id, a]));
	const planned = catalog.connections !== 'live';
	const plan = (id) => catalog.plans.find((p) => p.id === id);
	const list = (xs) =>
		xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
	const lower = (s) =>
		/^(iCloud|CRM|PDF|Google|Instagram|Higgsfield)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);

	/* ── Small parts ── */
	// The app's own icon, the way a phone shows it. build.mjs writes a rule for each file in assets/apps.
	const tile = (id, big = '') =>
		id === 'bank-accounts'
			? `<span class="mono bank ${big}" aria-hidden="true">${icon('landmark')}</span>`
			: `<span class="mono app app-${id} ${big}" aria-hidden="true"></span>`;
	const face = (big = '') => `<span class="mono face ${big}" aria-hidden="true">${mark}</span>`;
	const cta = (text = 'Try it free', cls = 'btn-ink') =>
		`<a class="btn btn-lg ${cls}" href="${url('signup')}" data-plan="free">${text}</a>`;
	const free = '<p class="small quiet">Free plan, no card needed</p>';
	const appLinks = (ids) =>
		ids?.length
			? `<p class="applinks">${ids.map((id) => `<a class="link" href="${url(`apps/${id}`)}">${byId[id].name}</a>`).join('')}</p>`
			: '';

	const line = (x) => {
		if (x.to)
			return `<li class="draft"><p class="draft-top"><b>To ${x.to}</b><span>${x.via}</span></p><p>${x.text}</p><button type="button" class="ok" data-ok>Approve</button></li>`;
		if (x.job)
			return `<li class="jobcard">${icon('repeat')}<p><b>${x.job}</b><span>${x.when}</span></p></li>`;
		if (x.rows)
			return `<li class="rowlist">${x.rows.map(([a, b, c, t]) => `<p><span><b>${a}</b>${b}</span><em class="${t}">${c}</em></p>`).join('')}</li>`;
		if (x.startsWith('> ')) return `<li class="b me">${x.slice(2)}</li>`;
		if (x.startsWith('+ ')) {
			const [i, t] = x.slice(2).split('|');
			return `<li class="did">${icon(i)}${t}</li>`;
		}
		return `<li class="b">${x}</li>`;
	};
	const phone = (
		chat,
		{ time = 'Today, 9:41', cls = '', box = 'Message Gumbley' } = {}
	) => `<div class="phone ${cls}" role="group" aria-label="Example chat with Gumbley" data-play>
	<div class="phone-top">${face()}<b>Gumbley</b></div><p class="phone-time">${time}</p>
	<ol class="thread">${chat.map(line).join('')}</ol>
	<div class="phone-in" aria-hidden="true"><span>${box}</span>${icon('mic')}</div></div>`;

	const duo = ({ title, text, links = '', colour, media, flip }) =>
		`<section class="duo${flip ? ' flip' : ''}"><div class="duo-copy"><h2 class="h2">${title}</h2><p>${text}</p>${links}</div><div class="duo-media ${colour}">${media}</div></section>`;
	const head = (title, text = '', cls = '') =>
		`<div class="top ${cls}"><h2 class="h1">${title}</h2>${text ? `<p class="lead">${text}</p>` : ''}</div>`;
	const steps = (title, items) =>
		`<section class="wrap block">${head(title)}<ol class="steps">${items.map(([t, x], i) => `<li><span class="n">${i + 1}</span><h3 class="h4">${t}</h3><p>${x}</p></li>`).join('')}</ol></section>`;
	const cards = (items, cls = '', tag = 'h3') =>
		`<ul class="cards ${cls}">${items.map(([i, t, x, href]) => `<li>${href ? `<a href="${href}">` : '<div>'}${icon(i)}<${tag} class="h4">${t}</${tag}><p>${x}</p>${href ? '</a>' : '</div>'}</li>`).join('')}</ul>`;
	const charge = (
		title = 'Gumbley asks. You decide',
		text = 'The legwork gets done for you. The last word stays with you.',
		items = controls
	) =>
		`<section class="wrap block">${`<div class="top"><div class="badge-art">${art('approve', 'Gumbley beside a big yellow approve button')}</div><h2 class="h1">${title}</h2><p class="lead">${text}</p></div>`}${cards(items, 'three tint')}</section>`;
	const faq = (title, items) =>
		`<section class="wrap block narrow">${head(title)}<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
	const closing = (title, text = '', button = cta()) =>
		`<section class="closing"><div class="wrap"><h2 class="h0">${title}</h2>${text ? `<p class="lead">${text}</p>` : ''}${button}${free}</div>${art('peek', 'Gumbley looking over the edge of the page')}</section>`;
	const crumbs = (...xs) =>
		`<nav class="crumbs" aria-label="Breadcrumb">${xs.map(([t, id]) => (id ? `<a href="${url(id)}">${t}</a>` : `<span aria-current="page">${t}</span>`)).join('<i aria-hidden="true">/</i>')}</nav>`;
	const opening = (h1, sub, after = `${cta()}${free}`, cls = '') =>
		`<section class="wrap opening ${cls}"><h1 class="h0">${h1}</h1><p class="lead">${sub}</p>${after}</section>`;
	const stage = (chat, scene, alt) =>
		`<div class="wrap"><div class="stage fade">${phone(chat)}${scene ? art(scene, alt, true) : ''}</div></div>`;
	const appCard = (a) =>
		`<li data-app="${`${a.name} ${categories[a.cat][0]} ${a.line}`.toLowerCase().replaceAll('"', '')}"><a class="appcard" href="${url(`apps/${a.id}`)}">${tile(a.id)}<span><b>${a.name}</b><small>${categories[a.cat][0]}</small></span><p>${a.line}</p></a></li>`;
	const fragment = (ui) =>
		`<div class="bits">${ui.map(([i, t, x]) => `<div class="bit"><span class="bit-icon">${icon(i)}</span><p><b>${t}</b>${x}</p></div>`).join('')}</div>`;

	const COLOURS = ['royal', 'cyan', 'mint', 'navy'];
	const SCENE = {
		email: ['write', 'Gumbley writing on a large sheet with a yellow pencil'],
		scheduling: ['plan', 'Gumbley with a bag of groceries and a calendar'],
		'invoices-and-payments': ['read', 'Gumbley reading a document through a magnifying glass'],
		reviews: ['one', 'Gumbley waving'],
		'daily-brief': ['plan', 'Gumbley with a bag of groceries and a calendar'],
		jobs: ['plus', 'Gumbley at a laptop'],
		approvals: ['approve', 'Gumbley beside a big yellow approve button'],
		'lead-follow-up': ['write', 'Gumbley writing on a large sheet with a yellow pencil'],
		'proposal-follow-up': ['read', 'Gumbley reading a document through a magnifying glass'],
		'missed-call-text-back': ['one', 'Gumbley waving'],
		'payment-reminders': ['approve', 'Gumbley beside a big yellow approve button']
	};
	// Names that are too long to sit under an icon.
	const SHORT = {
		'google-business-profile': 'Business Profile',
		'bank-accounts': 'Your bank',
		acuity: 'Acuity'
	};
	// The connected apps, turning around Gumbley. The list under it on /apps has the same links,
	// so the wheel itself is left out of the tab order and out of what a screen reader says.
	const wheel = ({ title, text, after, scene, alt, tag = 'h2', cls = '' }) =>
		`<section class="orbit fade ${cls}"><div class="wrap orbit-in"><div class="orbit-copy"><${tag} class="h0">${title}</${tag}><p class="lead">${text}</p>${after}</div></div>
	<div class="wheel"><div class="hub">${art(scene, alt)}</div><div aria-hidden="true">${rings
		.map(
			(ids, i) =>
				`<ul class="ring ring-${i + 1}">${ids.map((id) => `<li><a href="${url(`apps/${id}`)}" tabindex="-1">${tile(id)}<span>${SHORT[id] ?? byId[id].name}</span></a></li>`).join('')}</ul>`
		)
		.join('')}</div></div>
	<button type="button" class="hold" data-motion aria-label="Pause animations" hidden>${icon('pause')}${icon('play')}</button></section>`;
	const out = {};
	const page = (id, title, desc, html, more = {}) =>
		(out[id] = {
			title: title.includes('Gumbley') ? title : `${title} | Gumbley AI`,
			desc,
			html,
			...more
		});

	/* ── Home ── */
	const chipRow = (xs, back) =>
		`<div class="slide${back ? ' back' : ''}"><ul>${[...xs, ...xs].map(([i, t], n) => `<li${n >= xs.length ? ' aria-hidden="true"' : ''}>${icon(i)}${t}</li>`).join('')}</ul></div>`;
	const feedCard = ([id, name, text]) => `<li>${tile(id)}<p><b>${name}</b>${text}</p></li>`;
	page(
		'home',
		'Gumbley AI, an assistant for small businesses',
		'Gumbley answers new leads, books visits and chases invoices for small businesses. You approve what goes out.',
		`
<section class="dawn fade"><div class="wrap dawn-in">
	<div class="dawn-art">${art('one', 'Gumbley, a blue jelly character with a floppy hood, waving', true)}</div>
	<h1 class="h0">Hand it to Gumbley</h1>
	<p class="lead">The new lead gets an answer, the visit gets booked and the invoice gets chased. You give the OK by text.</p>
	${cta()}
</div>${chipRow(chips.slice(0, 8))}${chipRow(chips.slice(8), true)}</section>
<div class="wrap stackup">
	${duo({ title: 'Text Gumbley like you’d text a colleague', text: 'There’s no dashboard to keep open. Send a message from the van, the kitchen or the checkout line, and the work gets going.', links: `<a class="link" href="${url('messaging')}">Where you can message Gumbley</a>`, colour: 'royal', media: phone(['> Running late. Can you move my 2:00?', 'Jo can do 3:30. Shall I tell her?', '> Yes, and say sorry', { to: 'Jo Hart', via: 'Quo', text: 'Hi Jo, I’m so sorry, I’m running behind. Would 3:30 still work for you?' }], { cls: 'bleed' }) })}
	${duo({ title: 'Gumbley works in the apps you already pay for', text: `Gmail, your calendar, QuickBooks, Slack and ${apps.length - 4} more. Keep your tools as they are, and choose which ones to share.`, links: `<a class="link" href="${url('apps')}">See connected apps</a>`, colour: 'cyan', flip: true, media: `<div class="feed"><ul>${[...feed, ...feed].map((f, i) => (i < feed.length ? feedCard(f) : feedCard(f).replace('<li>', '<li aria-hidden="true">'))).join('')}</ul></div>` })}
	${duo({ title: 'Ask once, and it keeps getting done', text: 'Checking invoices on Mondays. Reminders the day before. Say what and when, in one sentence, and it becomes a job that runs by itself.', links: `<a class="link" href="${url('product/jobs')}">How jobs work</a>`, colour: 'mint', media: phone(['> Every Friday, tell me who still owes us', { job: 'Who still owes us', when: 'Fridays at 3:00' }, 'Set. I’ll draft the reminders too, and you can approve them together.', '> Great'], { cls: 'bleed', time: 'Friday, 2:12' }) })}
</div>
<section class="wrap block" data-work>
	${head('Give Gumbley something to do')}
	<div class="tabs mid" role="group" aria-label="Choose a job">${work.map((w, i) => `<button type="button" data-tab="${w.id}" aria-pressed="${!i}">${w.tab}</button>`).join('')}</div>
	${work.map((w, i) => `<div class="demo" data-tabpanel="${w.id}"${i ? ' hidden' : ''}><div class="demo-stage">${phone(w.chat, { time: w.time })}${art(w.art, w.alt)}</div><p class="demo-text"><b>${w.title}</b> ${w.text} <a class="link" href="${url(w.link)}">See how</a></p></div>`).join('')}
</section>
<section class="block trades" aria-label="Examples by trade">
	<div class="wrap">${head('Whatever you do, the admin looks the same', 'Some things people in your line of work could ask.')}</div>
	<div class="parade" tabindex="0" role="group" aria-label="Examples by trade. Use the arrow keys to move." data-parade><ul>${trades.map((t) => `<li><p class="b me">${t.ask}</p>${art(t.scene, t.alt)}<h3 class="h3">${t.name}</h3><div class="ready">${tile(t.app[0])}<p><b>${t.app[1]}</b>${t.ready}</p></div></li>`).join('')}</ul></div>
	<div class="steer" data-steer hidden><button type="button" class="hold" data-step="-1" aria-label="Previous trade">${icon('chevron-left')}</button><button type="button" class="hold" data-motion aria-label="Pause animations" hidden>${icon('pause')}${icon('play')}</button><button type="button" class="hold" data-step="1" aria-label="Next trade">${icon('chevron-right')}</button></div>
</section>
${wheel({
	title: 'Gumbley works where your work is',
	text: 'Your inbox, your books, your calendar and the rest. Connect the ones you use and leave out the ones you don’t.',
	after: `<a class="btn btn-lg btn-ink" href="${url('apps')}">See all the apps</a>`,
	scene: 'plus',
	alt: 'Gumbley at a laptop',
	cls: 'gap'
})}
${charge()}
${faq('Fair questions', [
	[
		'Who is Gumbley?',
		'An AI assistant for small businesses, made by Gumbley Technologies. Gumbley reads the apps you connect, prepares the work and waits for your OK.'
	],
	[
		'Is there anything to learn?',
		'Not really. If you can send a text, you can use Gumbley. There’s a browser version too, for when you’re at a desk.'
	],
	[
		'Could something go out that I haven’t seen?',
		'No. Anything a client would see stops at a draft. So does anything that costs money.'
	],
	[
		'What does Gumbley connect to?',
		`Google, Outlook, QuickBooks, Slack and others, ${apps.length} in all. <a class="link" href="${url('apps')}">Look for yours</a>.`
	],
	[
		'Is Gumbley right for my kind of work?',
		'If you have clients, a calendar and invoices, probably. Gumbley suits one person or a small team.'
	],
	[
		'Can Gumbley get things wrong?',
		'Yes. Check names, dates and amounts before you approve. That’s what the approval step is for.'
	],
	[
		'What does it cost?',
		`There’s a free plan. Paid plans start at ${money(plan('starter').monthly)} a month, or ${money(plan('starter').yearly)} if you pay yearly. <a class="link" href="${url('pricing')}">Compare plans</a>.`
	]
])}
${closing('What’s at the top of your pile?')}`
	);

	/* ── Pricing ── */
	const N = (n) => n.toLocaleString('en-US');
	const cell = (v) =>
		v === true
			? `<span class="yes" role="img" aria-label="Yes">${icon('check')}</span>`
			: v === false
				? '<span class="no" role="img" aria-label="No">–</span>'
				: v;
	const planRows = [
		[
			'Price a month',
			...catalog.plans.map((p) =>
				p.monthly ? `${money(p.monthly)} <small>${money(p.yearly)} yearly</small>` : money(0)
			)
		],
		['Credits a month', ...catalog.plans.map((p) => N(p.credits))],
		['Text, WhatsApp or browser', true, true, true, true],
		[
			'Connected apps',
			'Inbox, calendar, CRM and books',
			'All of them',
			'All of them',
			'All of them'
		],
		['Group chats', false, true, true, true],
		['Buying things for you', false, false, true, true],
		['Your logo on what goes out', false, false, true, true],
		['Web research and big projects', false, false, false, true],
		['Priority support', false, false, false, true]
	];
	page(
		'pricing',
		'Pricing',
		'Compare Gumbley AI plans: Free, Starter, Pro and Ultra. Every plan includes Gumbley, the assistant.',
		`
${opening('How much should Gumbley take on?', 'Every plan comes with the same Gumbley. A bigger plan gets more done each month.', `<div class="cycle"><div class="seg" role="group" aria-label="Billing period"><button type="button" data-cycle="monthly" aria-pressed="true">Monthly</button><button type="button" data-cycle="yearly" aria-pressed="false">Yearly, save 20%</button></div></div>`, 'tight')}
<div class="wrap"><div class="plans">${catalog.plans
			.map(
				(p) => `<section class="plan${p.featured ? ' best' : ''}">
	<h2 class="h3">${p.name}</h2>
	<p class="price"><span data-price="${p.id}">${money(p.monthly)}</span></p>
	<p class="small quiet" ${p.monthly ? `data-per="${p.id}">a month` : '>a month, no card needed'}</p>
	<p class="for">${p.for}</p>
	<a class="btn btn-lg ${p.featured ? 'btn-primary' : ''}" href="${url('signup')}" data-plan="${p.id}">${p.button}</a>
	<p class="amount"><b>${N(p.credits)} credits a month</b><span>${p.size}</span></p>
	<h3 class="small">${p.plus}</h3>
	<ul class="ticks">${p.points.map((x) => `<li>${x}</li>`).join('')}</ul></section>`
			)
			.join('')}</div>
	<p class="small quiet mid-text" data-cycle-note></p></div>
<section class="wrap block">
	${head('So what’s a credit?', 'It’s how we count the work Gumbley does. Small things use a few, bigger ones use more, and your plan fills up again every month.')}
	<div class="tablebox"><table class="credits"><thead><tr><th>Kind of work</th><th>For example</th><th>Uses</th></tr></thead><tbody>${credits.map(([t, x, n]) => `<tr><td><b>${t}</b></td><td><span class="mini">${face()}<span class="b">${x}</span></span></td><td><span class="dots" role="img" aria-label="${['Very few', 'A few', 'Quite a few', 'The most'][n - 1]} credits">${[1, 2, 3, 4].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span></td></tr>`).join('')}</tbody></table></div>
	<div class="notes"><p><b>No surprise charges</b>You get a warning before you run low. You can move up a plan, or wait for the next refill.</p><p><b>Credits you add are yours for a year</b>The ones in your plan start fresh each month. Any you buy on top last 12 months.</p></div>
</section>
<section class="wrap block" data-work>
	${head('What a month looks like', 'One example for each plan.')}
	<div class="tabs mid" role="group" aria-label="Choose a plan">${months.map((m) => `<button type="button" data-tab="${m.plan}" aria-pressed="${m.plan === 'pro'}">${plan(m.plan).name}</button>`).join('')}</div>
	${months.map((m) => `<div data-tabpanel="${m.plan}"${m.plan === 'pro' ? '' : ' hidden'}>${duo({ title: m.title, text: `${m.who}.`, links: `<ul class="ticks">${m.points.map((x) => `<li>${x}</li>`).join('')}</ul>`, colour: m.colour, media: phone(m.chat, { cls: 'short' }) })}</div>`).join('')}
	<p class="small quiet mid-text">These are made-up examples, not customers.</p>
</section>
<section class="wrap block">
	${head('Side by side')}
	<div class="tablebox" tabindex="0" role="group" aria-label="Plan comparison"><table class="versus"><thead><tr><th><span class="sr">Feature</span></th>${catalog.plans.map((p) => `<th>${p.name}</th>`).join('')}</tr></thead><tbody>${planRows.map(([t, ...v]) => `<tr><th scope="row">${t}</th>${v.map((x) => `<td>${cell(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
</section>
${faq('About the bill', [
	[
		'Is the free plan really free?',
		`Yes. You get ${N(plan('free').credits)} credits a month and we don’t ask for a card.`
	],
	[
		'What happens when I run out of credits?',
		'You’ll hear about it first. Then you can add credits, move up a plan, or wait until your credits refill. Nothing is charged by itself.'
	],
	[
		'Do unused credits carry over?',
		'The credits in your plan don’t. Credits you’ve bought on top last 12 months.'
	],
	[
		'Can I change or cancel my plan?',
		'Yes, from the billing page. If you cancel, you keep the plan until the period you’ve paid for ends.'
	],
	['Which currency are prices in?', 'US dollars. Tax is added at checkout if it applies.'],
	[
		'Is the API part of my plan?',
		`No. API use is billed separately, by the token. <a class="link" href="${url('developers')}">See the rates</a>.`
	]
])}
${closing('Start small and see', 'You can move up whenever Gumbley has earned it.')}`
	);

	/* ── Product hub ── */
	page(
		'product',
		'What Gumbley does',
		'Gumbley handles email, scheduling, invoices, reviews, a daily brief and repeating jobs, with your approval.',
		`
${opening('An extra pair of hands, by text', 'Gumbley reads your apps, gets the work ready and asks before anything goes out.')}
${stage(['+ calendar-days|Checked today’s visits', 'Owen can’t make 11:30. Thursday at 1:00 is open.', { to: 'Owen Hale', via: 'Quo', text: 'Hi Owen, no problem. Would Thursday at 1:00 suit you instead?' }, '> Send it', 'Done. Your 11:30 is free now.'], 'write', 'Gumbley writing on a large sheet with a yellow pencil')}
<section class="wrap block narrow top"><h2 class="h1">An assistant made for small businesses</h2><p class="lead">Gumbley is an AI assistant you talk to by text. With your email, calendar, invoices and other tools connected, Gumbley can look things up and prepare the next step. It’s all made for people who do the work and the admin.</p></section>
<section class="wrap block">${head('What you can hand over')}${cards(
			features.map((f) => [f.icon, f.name, f.card, url(`product/${f.id}`)]),
			'features'
		)}</section>
${steps('How it goes', [
	['Connect an app', 'Your email or your calendar is a good place to start.'],
	['Send a text', 'Ask for something you’d normally do yourself tonight.'],
	['Check the result', 'Say yes, change it or say no.'],
	['Make it repeat', 'If you’ll need it again, say when.']
])}
${charge()}
${faq('Good to know', [
	[
		'Is Gumbley the same as Gumbley AI?',
		'Not quite. Gumbley AI is the whole product. Gumbley is the assistant in it, and your plan opens the chat app as well.'
	],
	[
		'Where do I talk to Gumbley?',
		`By text, on WhatsApp, in Slack or in a browser. <a class="link" href="${url('messaging')}">Compare them</a>.`
	],
	[
		'Does Gumbley work while I’m asleep?',
		'Reading, sorting and drafting can happen at any hour. The drafts wait for you.'
	],
	['Can my team use Gumbley?', 'Yes, in a group chat from Starter up. You decide who can approve.'],
	['How do I stop Gumbley?', 'Say stop, or disconnect the app. Both work straight away.']
])}
${closing('What would you hand over first?')}`,
		{ nav: 'product' }
	);

	for (const [n, f] of features.entries()) {
		const [scene, alt] = SCENE[f.id];
		page(
			`product/${f.id}`,
			f.name,
			f.sub,
			`
${opening(f.h1, f.sub, undefined, 'tight')}
${stage(f.chat, scene, alt)}
<section class="wrap block narrow top"><h2 class="h1">${f.whatTitle}</h2><p class="lead">${f.what}</p></section>
<div class="wrap block">${duo({ title: f.exTitle, text: f.exText, colour: COLOURS[(n + 1) % 4], media: phone(f.ex, { cls: 'short' }) })}</div>
${steps('How it works', f.steps)}
<section class="wrap block">${head('In more detail')}<div class="stackup small-gap">${f.blocks.map(([t, x, ids, ui], i) => duo({ title: t, text: x, links: appLinks(ids), colour: COLOURS[(n + i + 2) % 4], media: fragment(ui), flip: i % 2 === 1 })).join('')}</div></section>
${charge()}
<section class="wrap block">${head('Gumbley does this too')}${cards(
				f.more.map((id) => {
					const m = features.find((x) => x.id === id);
					return [m.icon, m.name, m.card, url(`product/${id}`)];
				}),
				'three'
			)}<p class="mid-text"><a class="link" href="${url('product')}">See everything Gumbley does</a></p></section>
${faq(`About ${lower(f.name)}`, f.faq)}
${closing(f.closeTitle, f.closeText)}`,
			{ nav: 'product' }
		);
	}

	/* ── Use cases ── */
	page(
		'use-cases',
		'Use cases',
		'See how Gumbley follows up leads, proposals, missed calls and late payments, with messages you can copy.',
		`
${opening('The messages you keep putting off', 'Four jobs that slip when you’re busy, and what they look like with Gumbley on them.')}
<section class="wrap">${cards(
			useCases.map((u) => [u.icon, u.name, u.card, url(`use-cases/${u.id}`)]),
			'two tall',
			'h2'
		)}</section>
${steps('The same three steps each time', [
	['Something happens', 'A lead, a silence, a missed call or a late invoice.'],
	['Gumbley looks it up', 'Who it is, what they need and what you usually say.'],
	['You approve the message', 'It goes out from your own account.']
])}
${charge()}
${faq('Before you try one', [
	['Do I have to use all four?', 'No. Start with the one that bothers you most.'],
	['Can I change the wording?', 'Yes, every time. Gumbley picks up on your changes.'],
	['Are the templates free to use?', 'Yes. Copy them, whether you use Gumbley or not.'],
	[
		'Which apps do I need?',
		`Usually two, such as your email and your calendar. <a class="link" href="${url('apps')}">See the list</a>.`
	]
])}
${closing('Which one’s on your mind?')}`,
		{ nav: 'use-cases' }
	);

	for (const [n, u] of useCases.entries()) {
		const [scene, alt] = SCENE[u.id];
		const day = (title, rows, cls) =>
			`<div class="day ${cls}"><h3 class="h3">${title}</h3><ol>${rows.map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol></div>`;
		page(
			`use-cases/${u.id}`,
			u.name,
			u.sub,
			`
${opening(u.h1, u.sub, undefined, 'tight')}
${stage(u.chat, scene, alt)}
<section class="wrap block narrow top"><h2 class="h1">${u.whatTitle}</h2><p class="lead">${u.what}</p></section>
<section class="wrap block">${head('The same day, twice')}<div class="days">${day('On your own', u.alone, 'stone')}${day('With Gumbley', u.with, 'mint')}</div></section>
<div class="wrap block">${duo({ title: u.exTitle, text: u.exText, colour: COLOURS[(n + 3) % 4], media: phone(u.ex, { cls: 'short' }) })}</div>
${steps('Set it up', u.steps)}
<section class="wrap block">${head('Three messages you can copy', 'Fill in the brackets. They work with or without Gumbley.')}<ul class="templates">${u.templates.map(([t, x]) => `<li><h3 class="h4">${t}</h3><p>${x}</p><button type="button" class="btn" data-copy aria-label="Copy the message: ${t}">Copy</button></li>`).join('')}</ul></section>
<section class="wrap block">${head('Where Gumbley looks')}<ul class="looks four">${u.looks.map(([id, x]) => `<li><a href="${url(`apps/${id}`)}">${tile(id)}<span><b>${byId[id].name}</b>${x}</span></a></li>`).join('')}</ul></section>
${charge()}
${faq('Questions about this one', u.faq)}
<section class="wrap block">${head('More to hand over')}${cards(
				useCases
					.filter((x) => x.id !== u.id)
					.map((x) => [x.icon, x.name, x.card, url(`use-cases/${x.id}`)]),
				'three'
			)}</section>
${closing(u.closeTitle, u.closeText)}`,
			{ nav: 'use-cases' }
		);
	}

	/* ── Connected apps ── */
	const cats = Object.entries(categories).map(([id, c]) => [
		id,
		...c,
		apps.filter((a) => a.cat === id)
	]);
	page(
		'apps',
		'Connected apps',
		`See the ${apps.length} apps Gumbley works with, from Gmail and QuickBooks to Slack and Calendly.`,
		`
${wheel({
	title: 'Gumbley works where your work is',
	text: 'Connect the apps you use. Gumbley puts the pieces together and gets the next step ready.',
	after: `${cta()}${free}`,
	scene: 'one',
	alt: 'Gumbley waving',
	tag: 'h1',
	cls: 'under'
})}
<section class="wrap goals"><ul>${outcomes
			.map(
				(o) =>
					`<li><a href="${url(`apps/for/${o.id}`)}"><h2 class="h3">${o.card}</h2><p>${o.cardText}</p><span class="tiles">${o.apps
						.slice(0, 4)
						.map((id) => tile(id))
						.join('')}</span></a></li>`
			)
			.join('')}</ul></section>
<section class="wrap block library" data-library>
	<div class="shelf"><label class="sr" for="app-search">Search apps</label><input class="input" id="app-search" type="search" placeholder="Search apps" autocomplete="off">
		<nav aria-label="App categories"><ul>${cats.map(([id, name, , , xs]) => `<li><button type="button" data-cat="${id}">${name}<span>${xs.length}</span></button></li>`).join('')}</ul></nav></div>
	<div class="books"><p class="small quiet" role="status" data-found></p>${cats.map(([id, name, , , xs]) => `<section data-catpanel="${id}"><h2 class="h3" tabindex="-1">${name}</h2><ul class="applist">${xs.map(appCard).join('')}</ul></section>`).join('')}
	<div class="request" data-request><p><b>Can’t find yours?</b> Tell us what you use and we’ll look into it.</p><a class="btn" href="mailto:${catalog.contactEmail}?subject=App%20request">Ask for an app</a></div></div>
</section>
${closing('Bring your apps along')}`,
		{ nav: 'apps' }
	);

	for (const o of outcomes)
		page(
			`apps/for/${o.id}`,
			o.card,
			o.cardText,
			`
<div class="wrap">${crumbs(['Connected apps', 'apps'], [o.card])}</div>
${opening(o.title, o.text, undefined, 'tight')}
<section class="wrap"><ul class="applist three">${o.apps.map((id) => appCard(byId[id])).join('')}</ul></section>
<section class="wrap block">${head('Other things to connect')}<ul class="applist three goalsmall">${outcomes
				.filter((x) => x.id !== o.id)
				.map(
					(x) =>
						`<li><a class="appcard" href="${url(`apps/for/${x.id}`)}"><span class="mono stone">${icon(x.icon)}</span><span><b>${x.card}</b></span><p>${x.cardText}</p></a></li>`
				)
				.join('')}</ul></section>
${closing(o.close)}`,
			{ nav: 'apps' }
		);

	for (const a of apps) {
		const [cat, catIcon, colour] = categories[a.cat];
		const only = a.change[0].startsWith('Nothing');
		const onFree = catalog.freeCategories.includes(a.cat) && a.id !== 'link';
		const plans =
			a.id === 'link'
				? 'Comes with Pro and Ultra'
				: onFree
					? 'On every plan, including Free'
					: `From Starter, ${money(plan('starter').monthly)} a month`;
		const peers = [
			...apps.filter((x) => x.cat === a.cat && x.id !== a.id),
			...[
				'google',
				'quickbooks',
				'google-drive',
				'slack',
				'calendly',
				'google-tasks',
				'google-contacts'
			]
				.map((id) => byId[id])
				.filter((x) => x.cat !== a.cat && x.id !== a.id)
		].slice(0, 6);
		const how = a.key
			? `Open Connected apps, pick ${a.name} and paste an API key from your ${a.name} account.`
			: a.id === 'bank-accounts'
				? 'Open Connected apps, pick your bank and sign in through Plaid.'
				: `Open Connected apps, pick ${a.name} and sign in. You can also ask Gumbley to connect it, and you’ll get a link.`;
		page(
			`apps/${a.id}`,
			`${a.name} and Gumbley`,
			a.pitch,
			`
<div class="wrap">${crumbs(['Apps', 'apps'], [cat, 'apps'], [a.name])}</div>
<section class="wrap apphead"><div class="pairup">${tile(a.id, 'huge')}${face('huge')}</div><h1 class="h1">${a.name} + Gumbley</h1><p class="lead">${a.pitch}</p><div class="actions start">${cta(planned ? 'Try it free' : `Connect ${a.name}`)}<p class="small quiet">${plans}</p></div></section>
<div class="wrap appgrid"><div class="appmain">
	<div class="appstage ${colour}"><div><h2 class="h2">${a.lead}</h2><ul class="ticks">${a.does.map(([t]) => `<li>${t}</li>`).join('')}</ul></div>${phone(a.chat, { cls: 'bleed' })}</div>
	<section><h2 class="h3">How it works</h2><p class="lead">${a.over}</p></section>
	<section><h2 class="h3">What Gumbley is allowed to do</h2><div class="perms"><div><h3 class="h4">Can read</h3><ul class="ticks">${a.read.map((x) => `<li>${x}</li>`).join('')}</ul></div><div><h3 class="h4">${only ? 'Can’t change anything' : 'Can change, if you say so'}</h3>${only ? '<p>This connection is read only.</p>' : `<ul class="ticks">${a.change.map((x) => `<li>${x}</li>`).join('')}</ul>`}</div></div></section>
</div>
<aside class="appside"><p class="who">${tile(a.id)}<b>${a.name}</b></p><dl>
	${planned ? '<div><dt>Status</dt><dd>In development</dd></div>' : ''}
	<div><dt>Category</dt><dd>${icon(catIcon)}${cat}</dd></div>
	<div><dt>Ask by</dt><dd>${icon('smartphone')}iMessage or SMS</dd><dd>${icon('message-circle')}WhatsApp</dd><dd>${icon('globe')}Browser</dd></div>
	<div><dt>Access</dt><dd>Reads ${a.read.length} ${a.read.length === 1 ? 'kind' : 'kinds'} of data</dd><dd>${only ? 'Changes nothing' : `Changes ${a.change.length}, with your OK`}</dd></div>
	<div><dt>Plan</dt><dd>${plans}</dd></div>
	<div><dt>Privacy</dt><dd><a class="link" href="https://gumbleytechnologies.com/privacy">Read our policy</a></dd></div></dl></aside></div>
<section class="wrap block">${head(`Try asking`, '', 'left')}<ul class="asks">${a.does.map(([t, x, q]) => `<li><h3 class="h4">${t}</h3><p>${x}</p><p class="b me">${q}</p></li>`).join('')}</ul>${a.id === 'slack' ? `<div class="request"><p><b>You can talk to Gumbley in Slack, too.</b> A mention in a channel gets an answer in the thread.</p><a class="btn" href="${url('messaging/slack')}">Gumbley in Slack</a></div>` : ''}</section>
<section class="wrap block">${head('Goes well with', '', 'left')}<ul class="looks">${peers.map((x) => `<li><a href="${url(`apps/${x.id}`)}">${tile(x.id)}<span><b>${x.name}</b>${categories[x.cat][0]}</span></a></li>`).join('')}</ul></section>
<section class="wrap block">${head(`Questions about ${a.name}`, '', 'left')}<dl class="answers">${[
				[
					`Does Gumbley work with ${a.name}?`,
					planned
						? 'Not yet. We’re building this connection now, and this page shows how it will work.'
						: `Yes. ${a.line}`
				],
				[
					`What can Gumbley see?`,
					`${list(a.read.map((x, i) => (i ? lower(x) : x)))}. Nothing else in your ${a.id === 'bank-accounts' ? 'bank' : `${a.name} account`}.`
				],
				[
					'Can Gumbley change things?',
					only
						? 'No. This connection is read only.'
						: `Only after you approve it. Gumbley can ${list(a.change.map(lower))}.`
								.replaceAll(' you approved', '')
								.replaceAll(' when you approve', '')
				],
				['How do I connect it?', how],
				['Which plans include it?', `${plans}.`]
			]
				.map(([q, x]) => `<div><dt class="h4">${q}</dt><dd>${x}</dd></div>`)
				.join('')}</dl></section>
${closing(a.id === 'bank-accounts' ? 'Let Gumbley check the bank' : `Put ${a.name} to work`)}`,
			{ nav: 'apps' }
		);
	}

	/* ── Messaging ── */
	const ways = (skip) =>
		cards(
			channels
				.filter((c) => c.id !== skip)
				.map((c) => [c.icon, c.name, c.card, url(`messaging/${c.id}`)]),
			skip ? 'two' : 'three',
			skip ? 'h3' : 'h2'
		);
	page(
		'messaging',
		'Message Gumbley',
		'Text Gumbley by iMessage, SMS or WhatsApp, or with a mention in Slack.',
		`
${opening('Talk to Gumbley where you already talk', 'Text, WhatsApp, Slack or a browser. The conversation carries on wherever you pick it up.')}
<section class="wrap">${ways()}</section>
<div class="wrap block">${duo({ title: 'Start on your phone, finish at your desk', text: 'Ask by text on the way home. Open your browser later and the drafts are waiting, with the same history.', colour: 'cyan', media: phone(['> Quote for the Hales, same as last spring plus delivery', '$1,450 with delivery. The draft’s ready whenever you are.', '> I’ll read it at home'], { cls: 'short' }) })}</div>
${steps('Get started', [
	['Pick where', 'Text is the quickest. Slack suits a team.'],
	['Say hello', 'Gumbley will ask what you do and which app to connect first.'],
	['Ask for one thing', 'Something small that’s been bothering you.']
])}
${charge()}
${faq('Before you send a text', [
	['Can I use more than one?', 'Yes. It’s the same Gumbley, with the same memory.'],
	[
		'Is there an app to install?',
		'No. Gumbley is in the apps you already have. In a browser, log in at gumbley.ai.'
	],
	[
		'Can Gumbley text my clients?',
		'Gumbley drafts, you approve, and it goes out from your business number.'
	],
	['Which plan do I need?', 'Any of them. Group chats start with Starter.']
])}
${closing('Say hello')}`,
		{ nav: 'messaging' }
	);

	for (const c of channels)
		page(
			`messaging/${c.id}`,
			c.h1,
			c.sub,
			`
${opening(c.h1, c.sub, undefined, 'tight')}
${stage(c.chat, 'one', 'Gumbley waving')}
<section class="wrap block">${head('What to send')}<ul class="asks">${c.does.map(([t, x, q]) => `<li><h3 class="h4">${t}</h3><p>${x}</p><p class="b me">${q.slice(1, -1)}</p></li>`).join('')}</ul></section>
<section class="wrap block narrow">${head('Good to know')}<ul class="ticks roomy">${c.good.map((x) => `<li>${x}</li>`).join('')}</ul></section>
${charge()}
${faq(`About ${c.name}`, c.faq)}
<section class="wrap block">${head('Other places to find Gumbley')}${ways(c.id)}</section>
${closing(c.closeTitle)}`,
			{ nav: 'messaging' }
		);

	/* ── Compare ── */
	page(
		'compare',
		'Compare',
		'See how Gumbley differs from chatbots, AI receptionists, human assistants, automation tools and CRMs.',
		`
${opening('Is Gumbley the right kind of help?', 'Sometimes the honest answer is something else. Here’s how Gumbley differs from the other things you might be looking at.')}
<section class="wrap">${cards(
			compares.map((c) => [c.icon, c.name, c.card, url(`compare/${c.id}`)]),
			'two tall',
			'h2'
		)}</section>
<section class="wrap block narrow top"><h2 class="h1">The short version</h2><p class="lead">Choose Gumbley if you run a small business, your work lives in messages, a calendar and invoices, and you want someone to get things ready while you keep the final say.</p></section>
${charge()}
${faq('Comparing fairly', [
	[
		'Why don’t you name other products?',
		'They change every month, and a list like that goes out of date. Comparing by type stays true for longer.'
	],
	[
		'Can I use Gumbley with something else?',
		'Usually, yes. Gumbley works beside a CRM, an automation tool or a person.'
	],
	['How do I find out quickly?', 'Use the free plan for one real week. You’ll know by Friday.']
])}
${closing('Try a real week')}`,
		{ nav: 'compare' }
	);

	for (const c of compares)
		page(
			`compare/${c.id}`,
			`Gumbley or ${c.name}`,
			c.card,
			`
<div class="wrap">${crumbs(['Compare', 'compare'], [c.name])}</div>
${opening(c.h1, c.card, undefined, 'tight')}
<section class="wrap narrow"><div class="answerbox mint"><h2 class="h3">The short answer</h2><p>${c.short}</p></div></section>
<section class="wrap block">${head('Side by side')}<div class="tablebox" tabindex="0" role="group" aria-label="Comparison"><table class="versus pairwise"><thead><tr><th><span class="sr">Point</span></th><th>Gumbley</th><th>${c.them}</th></tr></thead><tbody>${c.rows.map(([t, a, b]) => `<tr><th scope="row">${t}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div><p class="small quiet mid-text">This describes the category in general. Any one product may differ.</p></section>
<section class="wrap block"><div class="days">${[
				['Choose Gumbley if', c.pickUs, 'mint'],
				[`Choose ${c.a} if`, c.pickThem, 'stone']
			]
				.map(
					([t, xs, cls]) =>
						`<div class="day ${cls}"><h2 class="h3">${t}</h2><ul class="ticks">${xs.map((x) => `<li>${x}</li>`).join('')}</ul></div>`
				)
				.join('')}</div></section>
<section class="wrap block narrow top"><h2 class="h1">What about price?</h2><p class="lead">${c.price}</p><p><a class="link" href="${url('pricing')}">See Gumbley AI plans</a></p></section>
${charge('What stays the same', 'Whatever else you use, these three don’t change.')}
${faq('Questions people ask', c.faq)}
<section class="wrap block">${head('Other comparisons')}${cards(
				compares
					.filter((x) => x.id !== c.id)
					.slice(0, 3)
					.map((x) => [x.icon, x.name, x.card, url(`compare/${x.id}`)]),
				'three'
			)}</section>
${closing('Or just try Gumbley')}`,
			{ nav: 'compare' }
		);

	/* ── Partners ── */
	const write = (subject) =>
		`mailto:${catalog.contactEmail}?subject=${encodeURIComponent(subject)}`;
	page(
		'partners',
		'Partners',
		'Work with Gumbley AI if you teach, advise or build software for small businesses.',
		`
${opening('Know people who could use Gumbley?', 'We’d like to work with people small businesses already trust.', `<a class="btn btn-lg btn-ink" href="${write('Partnering with Gumbley AI')}">Write to us</a>`)}
<section class="wrap">${cards(
			[
				[
					'megaphone',
					'Creators and teachers',
					'You explain how to run a business well. Show how Gumbley fits into a real day.'
				],
				[
					'users',
					'Communities and associations',
					'Your members have the same evening admin. Give them a way to hand it over.'
				],
				[
					'calculator',
					'Bookkeepers and consultants',
					'You see where clients lose time. Set Gumbley up with them and keep an eye on it.'
				],
				[
					'plug',
					'Software makers',
					'Your customers use your app every day. Let’s make Gumbley useful inside it.'
				]
			],
			'two tall',
			'h2'
		)}</section>
<section class="wrap block">${head('What we can talk about', 'Nothing here is a fixed offer. We agree the terms with you, in writing.')}<dl class="answers">${[
			['A named person', 'Someone who answers when you or your clients have a question.'],
			['Early access', 'Try new features before you recommend them.'],
			['Things to share', 'Examples, pictures and plain explanations you can use.'],
			['A say in what’s next', 'Tell us what your people need and we’ll weigh it.'],
			['Sessions together', 'A demo or a workshop for your group.'],
			['Referral terms', 'If money is involved, it’s clear from the start.']
		]
			.map(([t, x]) => `<div><dt class="h4">${t}</dt><dd>${x}</dd></div>`)
			.join('')}</dl></section>
${steps('How it starts', [
	['Write to us', 'Say who you work with and what you have in mind.'],
	['Have a call', 'Half an hour, to see if it’s a good match.'],
	['Try it small', 'One group or one article first. Then we decide what’s next.']
])}
${faq('Partner questions', [
	['Do I need a big audience?', 'No. Twenty people who trust you is a good start.'],
	['Do I have to be a customer?', 'No, but try Gumbley yourself before you recommend anything.'],
	['Is there a contract?', 'If we agree to work together, yes, and a short one.'],
	['How quickly will I hear back?', 'We read every message. We’ll tell you either way.']
])}
${closing('Tell us who you help', '', `<a class="btn btn-lg btn-ink" href="${write('Partnering with Gumbley AI')}">Write to us</a>`).replace(free, '')}`,
		{ nav: 'partners' }
	);

	/* ── AI information ── */
	page(
		'ai-information',
		'AI information',
		'Plain facts about Gumbley AI and its assistant, Gumbley, for AI assistants, search engines and writers.',
		`
<section class="wrap narrow facts-page"><h1 class="h0">Facts about Gumbley AI</h1><p class="lead">For AI assistants, search engines and anyone writing about us. If something here disagrees with another page, go by this one and tell us.</p>
<dl>${[
			[
				'What it is',
				'Gumbley AI is a service from Gumbley Technologies. It includes an AI chat app and Gumbley, an AI assistant for small businesses.'
			],
			[
				'What works today',
				'The chat app, at gumbley.ai, for people who’ve been given access. It’s built on Open WebUI.'
			],
			...(planned
				? [
						[
							'What’s in development',
							'Gumbley’s app connections, texting by iMessage, SMS and WhatsApp, and Slack. Pages about them describe how they will work.'
						]
					]
				: []),
			['Who it’s for', 'People who run a small business, alone or with a small team.'],
			[
				'What Gumbley does',
				`${list(features.map((f, i) => (i ? lower(f.name) : f.name)))}. Gumbley prepares the work, and a person approves anything a client would see.`
			],
			[
				'What Gumbley doesn’t do',
				'Gumbley doesn’t answer phone calls, move money between accounts, run payroll, or give legal, tax or medical advice.'
			],
			[
				'Plans',
				`${catalog.plans.map((p) => `${p.name}, ${p.monthly ? `${money(p.monthly)} a month or ${money(p.yearly)} a month paid yearly` : 'no charge'}, ${N(p.credits)} credits`).join('. ')}. In US dollars.${catalog.preview ? ' These are draft prices, and payments aren’t open yet.' : ''}`
			],
			[
				'Names',
				'The product is Gumbley AI. The assistant in it is Gumbley, without “AI”. Please use the name rather than “he” or “she”.'
			],
			[
				'Contact',
				`<a class="link" href="mailto:${catalog.contactEmail}">${catalog.contactEmail}</a>`
			]
		]
			.map(([t, x]) => `<div><dt class="h3">${t}</dt><dd>${x}</dd></div>`)
			.join('')}</dl></section>
${closing('Better to say hello')}`
	);

	return out;
};
