// Behaviour for every page. Each block looks for its own markup and does nothing without it.
{
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const C = JSON.parse($('#catalog').textContent);
	const plan = (id) => C.plans.find((p) => p.id === id);
	const cents = (n) =>
		new Intl.NumberFormat('en-CA', {
			style: 'currency',
			currency: C.currency,
			currencyDisplay: 'narrowSymbol'
		}).format(n);
	const whole = (n) => (Number.isInteger(n) ? cents(n).replace(/\.00$/, '') : cents(n));
	const press = (buttons, on) =>
		buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
	const el = (tag, props = {}, ...kids) => {
		const n = Object.assign(document.createElement(tag), props);
		n.append(...kids);
		return n;
	};
	const store = {
		get: (k) => {
			try {
				return sessionStorage.getItem(k);
			} catch {
				return null;
			}
		},
		set: (k, v) => {
			try {
				sessionStorage.setItem(k, v);
			} catch {
				/* private mode: the choice is only not remembered */
			}
		}
	};
	const today = new Date();
	const longDate = (d) =>
		d.toLocaleDateString('en-CA', { day: 'numeric', month: 'long', year: 'numeric' });
	const addMonths = (d, n) => {
		const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
		return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
	};

	/* ── Plan and billing period, shared by pricing and sign-up ── */
	const state = {
		plan: new URLSearchParams(location.search).get('plan') || store.get('plan') || 'plus',
		cycle: store.get('cycle') === 'yearly' ? 'yearly' : 'monthly',
		seats: 2
	};
	if (!plan(state.plan)) state.plan = 'plus';
	const seatsFor = (p) => (p.perSeat ? state.seats : 1);
	const due = (p, seats, cycle) =>
		p.monthly * seats * (cycle === 'yearly' ? C.yearlyMonthsCharged : 1);

	const paint = () => {
		store.set('plan', state.plan);
		store.set('cycle', state.cycle);
		$$('[data-cycle]').forEach((b) =>
			b.setAttribute('aria-pressed', String(b.dataset.cycle === state.cycle))
		);
		$$('.plans [data-price]').forEach((n) => {
			n.textContent = whole(
				due(plan(n.dataset.price), 1, state.cycle) / (state.cycle === 'yearly' ? 12 : 1)
			);
		});
		$$('[data-cycle-note]').forEach((n) => {
			n.textContent =
				(state.cycle === 'yearly' ? 'Billed once a year, for ten months.' : 'Billed every month.') +
				' Tax is added at checkout if it applies.';
		});
		const box = $('[data-signup]');
		if (!box) return;
		const p = plan(state.plan);
		const n = seatsFor(p);
		$$('[name=plan]', box).forEach((r) => (r.checked = r.value === state.plan));
		$('[data-seats]', box).hidden = !p.perSeat;
		const row = (a, b) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }));
		const rows = [row('Plan', p.name)];
		if (p.perSeat) rows.push(row('People', String(n)));
		rows.push(row('Price', `${whole(p.monthly)} a month${p.perSeat ? ' each' : ''}`));
		if (state.cycle === 'yearly')
			rows.push(row('Months charged', `${C.yearlyMonthsCharged} of 12`));
		$('[data-summary]', box).replaceChildren(...rows);
		$('[data-due]', box).textContent = cents(due(p, n, state.cycle));
		$('[data-renews]', box).textContent =
			`Renews on ${longDate(addMonths(today, state.cycle === 'yearly' ? 12 : 1))} at the same price.`;
		$('[data-signup-result]', box).textContent = '';
	};
	$$('[data-cycle]').forEach((b) =>
		b.addEventListener('click', () => {
			state.cycle = b.dataset.cycle;
			paint();
		})
	);
	$$('[data-plan]').forEach((a) =>
		a.addEventListener('click', () => {
			state.plan = a.dataset.plan;
			paint();
		})
	);

	/* ── Sign-up ── */
	const signup = $('[data-signup]');
	if (signup) {
		$('[data-choices]', signup).append(
			...C.plans.map((p) => {
				const r = el('input', { type: 'radio', name: 'plan', value: p.id, id: `plan-${p.id}` });
				r.addEventListener('change', () => {
					state.plan = p.id;
					paint();
				});
				return el(
					'label',
					{ className: 'choice', htmlFor: r.id },
					r,
					el('b', { textContent: p.name }),
					el('span', {
						textContent: `${whole(p.monthly)} ${p.perSeat ? 'per person a month' : 'a month'}`
					}),
					el('span', { className: 'muted', textContent: p.for })
				);
			})
		);
		const seats = $('#seats');
		const setSeats = (n) => {
			state.seats = Math.min(500, Math.max(2, Math.round(n) || 2));
			seats.value = state.seats;
			paint();
		};
		seats.addEventListener('change', () => setSeats(+seats.value));
		$$('[data-step]', signup).forEach((b) =>
			b.addEventListener('click', () => setSeats(state.seats + +b.dataset.step))
		);
		const email = $('#email');
		const help = $('[data-email-help]');
		const helpText = help.textContent;
		const check = () => {
			const ok = email.value.trim() !== '' && email.validity.valid;
			email.setAttribute('aria-invalid', String(!ok));
			help.textContent = ok ? helpText : 'Enter a full email address, like name@example.com.';
			return ok;
		};
		email.addEventListener('input', () => {
			if (email.getAttribute('aria-invalid') === 'true') check();
		});
		$('form', signup).addEventListener('submit', (e) => {
			e.preventDefault();
			if (!check()) return email.focus();
			if (C.checkoutUrl) {
				const q = new URLSearchParams({
					plan: state.plan,
					cycle: state.cycle,
					seats: seatsFor(plan(state.plan)),
					email: email.value.trim()
				});
				return location.assign(`${C.checkoutUrl}?${q}`);
			}
			$('[data-signup-result]', signup).textContent =
				'Payments aren’t connected yet, so nothing was charged and no account was created.';
		});
	}

	/* ── Billing (sample account) ── */
	const billing = $('[data-billing]');
	if (billing) {
		const p = plan('plus');
		$('[data-price]', billing).textContent = whole(p.monthly);
		$('[data-invoices]', billing).replaceChildren(
			...['December 12, 2026', 'November 12, 2026', 'October 12, 2026'].map((d) =>
				el(
					'tr',
					{},
					el('td', { textContent: d }),
					el('td', { textContent: 'Plus' }),
					el('td', { className: 'num', textContent: cents(p.monthly) }),
					el('td', { textContent: 'Paid' })
				)
			)
		);
		const box = $('[data-cancel-box]', billing);
		const out = $('[data-billing-result]', billing);
		const open = $('[data-cancel]', billing);
		const say = (what) =>
			(out.textContent = `${what} isn’t connected yet. This is a sample account, so nothing changed.`);
		open.addEventListener('click', () => {
			box.hidden = false;
			out.textContent = '';
			$('[data-cancel-no]', box).focus();
		});
		$('[data-cancel-no]', box).addEventListener('click', () => {
			box.hidden = true;
			open.focus();
		});
		$('[data-cancel-yes]', box).addEventListener('click', () => {
			box.hidden = true;
			say('Cancelling');
			open.focus();
		});
		$$('[data-preview-action]', billing).forEach((b) =>
			b.addEventListener('click', () => {
				say(b.dataset.previewAction);
				out.scrollIntoView({ block: 'center' });
			})
		);
	}

	/* ── Pricing calculators ── */
	const people = $('#people');
	if (people) {
		const draw = () => {
			const n = +people.value;
			$('[data-out=people]').textContent = n;
			const rows = C.plans
				.filter((p) => (n === 1 ? !p.perSeat : p.perSeat || p.id === 'plus'))
				.map((p) =>
					el(
						'tr',
						{},
						el('td', { textContent: p.perSeat || n === 1 ? p.name : `${p.name}, ${n} accounts` }),
						el('td', { className: 'num', textContent: whole(p.monthly * n * 12) }),
						el('td', { className: 'num', textContent: whole(due(p, n, 'yearly')) })
					)
				);
			$('[data-year-rows]').replaceChildren(...rows);
		};
		people.addEventListener('input', draw);
		draw();
	}
	const api = $('[data-apicalc]');
	if (api) {
		const sel = $('#api-model');
		const priced = C.models.filter((m) => m.input != null);
		sel.append(...priced.map((m) => el('option', { value: m.id, textContent: m.name })));
		const val = (id) => Math.max(0, +$(id).value || 0);
		const draw = () => {
			const m = priced.find((x) => x.id === sel.value);
			$('[data-api-total]').textContent = cents(
				(val('#api-req') * (val('#api-in') * m.input + val('#api-out') * m.output)) / 1e6
			);
		};
		api.addEventListener('input', draw);
		draw();
	}

	/* ── Models ── */
	$$('[data-picker]').forEach((box) => {
		const buttons = $$('[data-pick]', box);
		buttons.forEach((b) =>
			b.addEventListener('click', () => {
				press(buttons, b);
				$$('[data-panel]', box).forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.pick));
			})
		);
	});
	const list = $('[data-modelrows]');
	if (list)
		list.append(
			...C.models.map((m) =>
				el(
					'article',
					{ className: 'modelrow' },
					el(
						'div',
						{},
						el('h2', { className: 'heading', textContent: m.name }),
						el('code', { textContent: m.id })
					),
					el(
						'div',
						{},
						el('p', { className: 'row-title', textContent: m.line }),
						el('p', { className: 'muted', textContent: m.body })
					),
					el(
						'div',
						{ className: 'rate' },
						el('p', { className: 'row-title', textContent: m.status }),
						el('p', {
							className: 'muted',
							textContent:
								m.input == null
									? 'No rate set'
									: `${whole(m.input)} in, ${whole(m.output)} out per million tokens`
						})
					)
				)
			)
		);

	const code = $('[data-code]');
	if (code) {
		const samples = {
			curl: `curl https://gumbley.ai/api/chat/completions \\\n  -H "Authorization: Bearer $GUMBLEY_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "gumbley-core",\n    "messages": [\n      {"role": "user", "content": "Write a two-line thank-you note."}\n    ]\n  }'`,
			python: `import os\nfrom openai import OpenAI\n\nclient = OpenAI(\n    base_url="https://gumbley.ai/api",\n    api_key=os.environ["GUMBLEY_KEY"],\n)\n\nreply = client.chat.completions.create(\n    model="gumbley-core",\n    messages=[{"role": "user", "content": "Write a two-line thank-you note."}],\n)\nprint(reply.choices[0].message.content)`,
			js: `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "https://gumbley.ai/api",\n  apiKey: process.env.GUMBLEY_KEY,\n});\n\nconst reply = await client.chat.completions.create({\n  model: "gumbley-core",\n  messages: [{ role: "user", content: "Write a two-line thank-you note." }],\n});\nconsole.log(reply.choices[0].message.content);`
		};
		const out = $('[data-code-out]', code);
		const buttons = $$('[data-lang]', code);
		const copy = $('[data-copy-code]', code);
		buttons.forEach((b) =>
			b.addEventListener('click', () => {
				press(buttons, b);
				out.textContent = samples[b.dataset.lang];
				copy.textContent = 'Copy code';
			})
		);
		out.textContent = samples.curl;
		copy.addEventListener('click', async () => {
			try {
				await navigator.clipboard.writeText(out.textContent);
				copy.textContent = 'Copied';
			} catch {
				copy.textContent = 'Select the code to copy it';
			}
		});
	}

	/* ── Home: scripted examples ── */
	const demo = $('[data-demo]');
	if (demo) {
		const p = (t, c = '') => el('p', { textContent: t, className: c });
		const answer = (...kids) => el('div', { className: 'answer' }, ...kids);
		const out = (t) => el('div', { className: 'bubble out', textContent: t });
		const scenes = {
			reply: [
				'Gumbley Core',
				() => [
					out(
						'A customer says their mugs arrived chipped. Write a reply that offers a replacement.'
					),
					answer(
						p('Here’s a draft you can edit:'),
						p(
							'“Hi Priya, I’m sorry your mugs arrived chipped. We’ll send a new set at no cost, and you don’t need to return the old ones. Is the address on your order still the right one?”'
						),
						p('I assumed you don’t want the chipped mugs back. Should I change that?')
					)
				]
			],
			lease: [
				'Gumbley Reason',
				() => [
					el('div', { className: 'filechip', textContent: 'Lease.pdf' }),
					out('I want to move out when this ends. When do I have to give notice?'),
					answer(
						p('Give written notice by 2 July. Your lease ends on 31 August and asks for 60 days.'),
						p(
							'From Lease.pdf, section 14: “The tenant shall give no less than sixty (60) days’ written notice.”',
							'source'
						),
						p('Check your local rules too. They can override what a lease says.')
					)
				]
			],
			dinner: [
				'Gumbley Core',
				() => [
					out('Plan three dinners for four people. Keep the total under $60.'),
					answer(
						el(
							'table',
							{},
							el(
								'tbody',
								{},
								...[
									['Chickpea curry with rice', '$14'],
									['Sheet-pan chicken and potatoes', '$24'],
									['Pasta with greens and beans', '$15'],
									['Total', '$53']
								].map(([a, b]) =>
									el(
										'tr',
										{},
										el('td', { textContent: a }),
										el('td', { className: 'num', textContent: b })
									)
								)
							)
						),
						p('These prices are estimates. Tell me your store and I’ll look for current ones.')
					)
				]
			]
		};
		const buttons = $$('[data-demo-pick]', demo);
		const play = (k) => {
			const [model, build] = scenes[k];
			$('[data-demo-model]', demo).textContent = model;
			const nodes = build();
			nodes.forEach((n, i) => (n.style.animationDelay = `${i * 180}ms`));
			$('[data-demo-thread]', demo).replaceChildren(...nodes);
		};
		buttons.forEach((b) =>
			b.addEventListener('click', () => {
				press(buttons, b);
				play(b.dataset.demoPick);
			})
		);
		play('reply');
	}

	/* ── Assistant: the approval step ── */
	const approval = $('[data-approval]');
	if (approval) {
		const result = $('[data-approval-result]', approval);
		const actions = $('[data-approval-actions]', approval);
		const draft = $('#draft');
		$$('[data-approve]', approval).forEach((b) =>
			b.addEventListener('click', () => {
				const yes = b.dataset.approve === 'yes';
				const again = el('button', {
					type: 'button',
					className: 'btn',
					textContent: 'Try it again'
				});
				again.addEventListener('click', () => {
					result.replaceChildren();
					actions.hidden = false;
					draft.disabled = false;
					$('[data-approve]', approval).focus();
				});
				result.replaceChildren(
					yes
						? 'Approved. In the finished product, the message would go out now. '
						: 'Nothing was sent. Gumbley would ask what you’d like to change. ',
					again
				);
				actions.hidden = true;
				draft.disabled = true;
				again.focus();
			})
		);
	}

	/* ── Gumbley looks toward the pointer ── */
	if (matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover)').matches) {
		const drops = $$('.gumbley').map((d) => [d, $('.eyes', d)]);
		addEventListener(
			'pointermove',
			(e) =>
				drops.forEach(([d, eyes]) => {
					const r = d.getBoundingClientRect();
					if (!r.width) return;
					const x = e.clientX - (r.left + r.width / 2);
					const y = e.clientY - (r.top + r.height / 2);
					const len = Math.hypot(x, y) || 1;
					const reach = Math.min(9, len / 24);
					eyes.style.transform = `translate(${(x / len) * reach}px,${(y / len) * reach}px)`;
				}),
			{ passive: true }
		);
	}

	/* ── Single-file preview: one view per hash ── */
	const views = $$('[data-view]');
	if (views.length) {
		const show = () => {
			const id = views.some((v) => v.dataset.view === location.hash.slice(1))
				? location.hash.slice(1)
				: 'home';
			views.forEach((v) => (v.hidden = v.dataset.view !== id));
			$$('[data-nav]').forEach((a) =>
				a.dataset.nav === id
					? a.setAttribute('aria-current', 'page')
					: a.removeAttribute('aria-current')
			);
			$$('.menu').forEach((m) => (m.open = false));
			scrollTo(0, 0);
		};
		addEventListener('hashchange', show);
		show();
	}
	paint();
}
