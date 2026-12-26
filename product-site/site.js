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
					el('span', { className: 'quiet', textContent: p.for })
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
						el('h2', { className: 'h2', textContent: m.name }),
						el('code', { textContent: m.id })
					),
					el(
						'div',
						{},
						el('p', { className: 'h4', textContent: m.line }),
						el('p', { className: 'quiet', textContent: m.body })
					),
					el(
						'div',
						{ className: 'rate' },
						el('p', { className: 'h4', textContent: m.status }),
						el('p', {
							className: 'quiet',
							textContent:
								m.input == null
									? 'No rate set'
									: `${whole(m.input)} in, ${whole(m.output)} out per million tokens`
						})
					)
				)
			)
		);

	const chooser = $('[data-chooser]');
	if (chooser) {
		const jobs = [
			[
				'Write an email',
				'gumbley-core',
				'It answers quickly, and a short draft doesn’t need much working out.'
			],
			[
				'Check a contract',
				'gumbley-reason',
				'Terms refer to each other, so it helps to have a model that works through them in order.'
			],
			[
				'Fix some code',
				'gumbley-reason',
				'It can follow the problem across several steps before it suggests a change.'
			],
			[
				'Sum up a meeting',
				'gumbley-core',
				'Paste your notes and ask for decisions and next steps. Speed matters more than depth here.'
			],
			[
				'Handle private files',
				'gumbley-local',
				'This one is planned, not ready. Until it is, don’t upload anything you couldn’t send to an outside provider.'
			]
		];
		const buttons = jobs.map(([t]) => el('button', { type: 'button', textContent: t }));
		const pick = (i) => {
			press(buttons, buttons[i]);
			$('[data-choice-name]', chooser).textContent = C.models.find((m) => m.id === jobs[i][1]).name;
			$('[data-choice-why]', chooser).textContent = jobs[i][2];
		};
		buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
		$('[data-chooser-jobs]', chooser).append(...buttons);
		pick(0);
	}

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

	/* ── Home: three scripted jobs that recompute ── */
	const copyText = async (text) => {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			return false;
		}
	};
	const jobs = $('[data-jobs]');
	if (jobs) {
		const tabs = $$('[data-job]', jobs);
		tabs.forEach((b) =>
			b.addEventListener('click', () => {
				press(tabs, b);
				$$('[data-panel]', jobs).forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.job));
			})
		);

		const letters = {
			warm: 'Hi Priya, I’m so sorry your mugs arrived chipped. That’s no way to start a morning. We’re packing a new set for you at no cost, and you can keep or recycle the old ones. Is the address on your order still right?',
			short:
				'Hi Priya, sorry about the chipped mugs. We’ll send a new set for free, and there’s no need to return the old ones. Is your address still the same?',
			formal:
				'Dear Priya, thank you for letting us know that your mugs arrived damaged. We apologize for the inconvenience. We will send a replacement set at no charge, and no return is required. Please confirm your delivery address.'
		};
		const letter = $('[data-letter]', jobs);
		const tones = $$('[data-tone]', jobs);
		const copy = $('[data-copy-letter]', jobs);
		const setTone = (b) => {
			press(tones, b);
			letter.textContent = letters[b.dataset.tone];
			copy.textContent = 'Copy reply';
		};
		tones.forEach((b) => b.addEventListener('click', () => setTone(b)));
		copy.addEventListener('click', async () => {
			copy.textContent = (await copyText(letter.textContent))
				? 'Copied'
				: 'Select the text to copy it';
		});
		setTone(tones[0]);

		const end = $('#lease-end');
		const notice = $('[data-notice]', jobs);
		const drawNotice = () => {
			const [y, m, d] = end.value.split('-').map(Number);
			if (!y) return (notice.textContent = 'Choose the date your lease ends.');
			const by = new Date(y, m - 1, d - 60);
			notice.textContent =
				by < today
					? `The deadline was ${longDate(by)}. Talk to your landlord now.`
					: `Give written notice by ${longDate(by)}.`;
		};
		end.addEventListener('input', drawNotice);
		drawNotice();

		const eaters = $('#eaters');
		const budget = $('#budget');
		const drawDinners = () => {
			const n = +eaters.value;
			const max = +budget.value;
			const meals = [
				['Chickpea curry with rice', 3.5],
				['Sheet-pan chicken and potatoes', 6],
				['Pasta with greens and beans', 3.75]
			];
			const total = () => meals.reduce((t, [, c]) => t + c * n, 0);
			const swaps = [];
			if (total() > max) {
				meals[1] = ['Egg fried rice', 2.75];
				swaps.push('the chicken for egg fried rice');
			}
			if (total() > max) {
				meals[2] = ['Lentil soup and toast', 2.25];
				swaps.push('the pasta for lentil soup');
			}
			$('[data-out=eaters]').textContent = n;
			$('[data-out=budget]').textContent = whole(max);
			const row = (a, b, c = '') =>
				el(
					'tr',
					{ className: c },
					el('td', { textContent: a }),
					el('td', { className: 'num', textContent: b })
				);
			$('[data-dinners]', jobs).replaceChildren(
				...meals.map(([t, c]) => row(t, cents(c * n))),
				row('Total', cents(total()), 'sumrow')
			);
			const left = max - total();
			const swapped = swaps.length ? `I swapped ${swaps.join(' and ')}. ` : '';
			$('[data-dinner-note]', jobs).textContent =
				left < 0
					? `${swapped}It’s still ${cents(-left)} over. Try a bigger budget or fewer people.`
					: `${swapped}${left ? `That leaves ${cents(left)}.` : 'That’s exactly your budget.'} Prices are estimates.`;
		};
		[eaters, budget].forEach((i) => i.addEventListener('input', drawDinners));
		drawDinners();
	}

	const prompts = $('[data-prompts]');
	if (prompts) {
		const lines = {
			home: [
				'Turn this list of chores into a plan for Saturday. We have two adults and three hours.',
				'Explain this insurance letter in plain words and tell me if I have to do anything.',
				'Write a kind message asking my neighbour to keep their dog in at night.'
			],
			work: [
				'Turn these notes into decisions, owners and deadlines. List anything that has no owner.',
				'Read this contract and pull out every date, cost and notice period.',
				'Shorten this update to five sentences for someone who missed the project.'
			],
			shop: [
				'Write a product description from these facts. Don’t add anything I haven’t told you.',
				'Draft a reply to this two-star review. Apologize once and offer a fix.',
				'Compare these three supplier quotes in a table, with delivery included.'
			],
			school: [
				'Quiz me on this chapter, one question at a time. Tell me why when I’m wrong.',
				'Find the weakest argument in my essay. Don’t rewrite it.',
				'Explain this formula with an example from cooking.'
			]
		};
		const tabs = $$('[data-place]', prompts);
		const status = $('[data-prompt-status]', prompts);
		const draw = (b) => {
			press(tabs, b);
			status.textContent = '';
			$('[data-prompt-list]', prompts).replaceChildren(
				...lines[b.dataset.place].map((t) => {
					const c = el('button', { type: 'button', className: 'btn', textContent: 'Copy' });
					c.setAttribute('aria-label', `Copy: ${t}`);
					c.addEventListener('click', async () => {
						const ok = await copyText(t);
						$$('button', c.closest('ul')).forEach((x) => (x.textContent = 'Copy'));
						if (ok) c.textContent = 'Copied';
						status.textContent = ok
							? 'Copied. Paste it into a new chat.'
							: 'Your browser blocked copying. Select the text instead.';
					});
					return el('li', {}, el('span', { textContent: t }), c);
				})
			);
		};
		tabs.forEach((b) => b.addEventListener('click', () => draw(b)));
		draw(tabs[0]);
	}

	/* ── Business: the visitor's own numbers ── */
	const worth = $('[data-worth]');
	if (worth) {
		const get = (id) => +$(id, worth).value;
		const draw = () => {
			const n = get('#w-people');
			const mins = get('#w-min');
			const rate = get('#w-rate');
			const value = ((n * mins) / 60) * rate * (52 / 12);
			const cost = plan('team').monthly * n;
			$('[data-out=w-people]').textContent = n;
			$('[data-out=w-min]').textContent = mins;
			$('[data-out=w-rate]').textContent = whole(rate);
			$('[data-w-value]').textContent = `${cents(value)} a month`;
			$('[data-w-cost]').textContent = `${cents(cost)} a month`;
			$('[data-w-label]').textContent =
				value >= cost ? 'Worth more than it costs by' : 'Costs more than it saves by';
			$('[data-w-net]').textContent = cents(Math.abs(value - cost));
		};
		worth.addEventListener('input', draw);
		draw();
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

	/* ── Scenes: play each loop while it is on screen ──
	   A loop is a video with colour on top and transparency below. One WebGL
	   canvas joins the halves and copies the result onto the page. Without
	   WebGL or video, or when less motion is asked for, the still stays. */
	const calm = matchMedia('(prefers-reduced-motion: reduce)');
	const sceneEls = $$('[data-scene]');
	const joiner = (g) => {
		const shader = (type, src) => {
			const x = g.createShader(type);
			g.shaderSource(x, src);
			g.compileShader(x);
			return x;
		};
		const prog = g.createProgram();
		g.attachShader(
			prog,
			shader(
				g.VERTEX_SHADER,
				'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}'
			)
		);
		g.attachShader(
			prog,
			shader(
				g.FRAGMENT_SHADER,
				'precision highp float;varying vec2 v;uniform sampler2D t;uniform float e;void main(){float y=clamp(v.y,e,1.-e)*.5;float a=texture2D(t,vec2(v.x,y+.5)).r;a=a<.06?0.:a*a;gl_FragColor=vec4(min(texture2D(t,vec2(v.x,y)).rgb,vec3(a)),a);}'
			)
		);
		g.linkProgram(prog);
		if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
		g.useProgram(prog);
		g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
		g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
		const at = g.getAttribLocation(prog, 'p');
		g.enableVertexAttribArray(at);
		g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
		g.bindTexture(g.TEXTURE_2D, g.createTexture());
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
		const edge = g.getUniformLocation(prog, 'e');
		return (video, canvas) => {
			const w = video.videoWidth;
			const h = video.videoHeight / 2;
			if (g.canvas.width !== w || g.canvas.height !== h) {
				g.canvas.width = w;
				g.canvas.height = h;
			}
			g.viewport(0, 0, w, h);
			g.uniform1f(edge, 1 / h);
			g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, video);
			g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
			}
			const c = canvas.getContext('2d');
			c.globalCompositeOperation = 'copy';
			c.drawImage(g.canvas, 0, 0);
		};
	};
	const gl =
		sceneEls.length &&
		'IntersectionObserver' in window &&
		document.createElement('canvas').getContext('webgl', { preserveDrawingBuffer: true });
	const join = gl && joiner(gl);
	if (join) {
		const toggle = $('[data-motion]');
		const loops = new Map();
		let onScreen = [];
		let stopped = store.get('motion') === 'off';
		let frame = 0;
		const address = (name) => {
			const packed = document.getElementById(`loop-${name}`);
			if (!packed) return `/_site/scenes/${name}.mp4`;
			const bytes = Uint8Array.from(atob(packed.textContent), (ch) => ch.charCodeAt(0));
			return URL.createObjectURL(new Blob([bytes], { type: 'video/mp4' }));
		};
		const loopFor = (box) => {
			if (!loops.has(box)) {
				const video = el('video', { muted: true, loop: true, playsInline: true });
				video.src = address(box.dataset.scene);
				const canvas = el('canvas');
				canvas.setAttribute('aria-hidden', 'true');
				box.append(canvas);
				loops.set(box, { video, canvas, shown: -1 });
			}
			return loops.get(box);
		};
		const moving = () => !stopped && !calm.matches && onScreen.length > 0;
		const tick = () => {
			frame = 0;
			onScreen.forEach((box) => {
				const one = loops.get(box);
				if (!one || one.video.readyState < 2 || one.video.currentTime === one.shown) return;
				one.shown = one.video.currentTime;
				join(one.video, one.canvas);
				box.classList.add('playing');
			});
			if (moving()) frame = requestAnimationFrame(tick);
		};
		const update = () => {
			loops.forEach((one, box) => {
				if (!moving() || !onScreen.includes(box)) one.video.pause();
			});
			if (moving()) {
				onScreen.forEach((box) =>
					loopFor(box)
						.video.play()
						.catch(() => {})
				);
				if (!frame) frame = requestAnimationFrame(tick);
			}
			toggle.hidden = calm.matches;
			toggle.textContent = stopped ? 'Play animations' : 'Pause animations';
		};
		const watch = new IntersectionObserver(
			(entries) => {
				entries.forEach((e) => {
					onScreen = onScreen.filter((box) => box !== e.target);
					if (e.isIntersecting) onScreen.push(e.target);
				});
				update();
			},
			{ rootMargin: '80px' }
		);
		sceneEls.forEach((box) => watch.observe(box));
		calm.addEventListener('change', update);
		toggle.addEventListener('click', () => {
			stopped = !stopped;
			store.set('motion', stopped ? 'off' : 'on');
			update();
		});
		update();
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
