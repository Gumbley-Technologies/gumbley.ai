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
		plan: new URLSearchParams(location.search).get('plan') || store.get('plan') || 'free',
		cycle: store.get('cycle') === 'yearly' ? 'yearly' : 'monthly'
	};
	if (!plan(state.plan)) state.plan = 'free';
	const rate = (p) => (state.cycle === 'yearly' ? p.yearly : p.monthly);
	const due = (p) => (state.cycle === 'yearly' ? p.yearly * 12 : p.monthly);

	const paint = () => {
		store.set('plan', state.plan);
		store.set('cycle', state.cycle);
		$$('[data-cycle]').forEach((b) =>
			b.setAttribute('aria-pressed', String(b.dataset.cycle === state.cycle))
		);
		$$('.plans [data-price]').forEach((n) => {
			n.textContent = whole(rate(plan(n.dataset.price)));
		});
		$$('[data-per]').forEach((n) => {
			n.textContent =
				state.cycle === 'yearly' ? `a month, ${whole(due(plan(n.dataset.per)))} a year` : 'a month';
		});
		$$('[data-cycle-note]').forEach((n) => {
			n.textContent = `Prices are in US dollars and billed ${state.cycle === 'yearly' ? 'once a year' : 'every month'}. Tax is added at checkout if it applies.`;
		});
		const box = $('[data-signup]');
		if (!box) return;
		const p = plan(state.plan);
		const paid = p.monthly > 0;
		$$('[name=plan]', box).forEach((r) => {
			const each = plan(r.value);
			r.checked = r.value === state.plan;
			if (each.monthly) $('span', r.parentElement).textContent = `${whole(rate(each))} a month`;
		});
		$$('[data-paid]', box).forEach((n) => (n.hidden = !paid));
		const row = (a, b) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }));
		const rows = [
			row('Plan', p.name),
			row('Credits', `${p.credits.toLocaleString('en-US')} a month`),
			row('Price', paid ? `${whole(rate(p))} a month` : 'Free')
		];
		if (paid && state.cycle === 'yearly') rows.push(row('Billed', '12 months together'));
		$('[data-summary]', box).replaceChildren(...rows);
		$('[data-due]', box).textContent = cents(paid ? due(p) : 0);
		$('[data-renews]', box).textContent = paid
			? `Renews on ${longDate(addMonths(today, state.cycle === 'yearly' ? 12 : 1))} at the same price.`
			: 'No card needed. Your credits refill every month.';
		$('[data-go]', box).textContent = paid ? 'Continue to payment' : 'Create my account';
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
					el('span', { textContent: '$0' }),
					el('span', {
						className: 'quiet',
						textContent: `${p.credits.toLocaleString('en-US')} credits. ${p.for}`
					})
				);
			})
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
		const go = $('[data-go]', signup);
		const result = $('[data-signup-result]', signup);
		$('form', signup).addEventListener('submit', async (e) => {
			e.preventDefault();
			if (!check()) return email.focus();
			const paid = plan(state.plan).monthly > 0;
			if (C.checkoutUrl) {
				// The email goes in the body. In the address it would end up in logs and history.
				go.disabled = true;
				result.textContent = '';
				try {
					const reply = await fetch(C.checkoutUrl, {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({
							plan: state.plan,
							cycle: state.cycle,
							email: email.value.trim()
						})
					});
					if (!reply.ok) throw new Error(`Checkout answered ${reply.status}`);
					const next = new URL((await reply.json()).url, location.href);
					// Only ever hand over to Stripe's own page, or stay here.
					if (next.origin !== 'https://checkout.stripe.com' && next.origin !== location.origin)
						throw new Error('Unexpected checkout address');
					location.assign(next);
				} catch {
					result.textContent = 'Checkout didn’t open, so nothing was charged. Please try again.';
				}
				go.disabled = false;
				return;
			}
			result.textContent = paid
				? 'Payments aren’t connected yet, so nothing was charged and no account was created.'
				: 'Sign-up isn’t open yet, so no account was created.';
		});
	}

	/* ── Billing (sample account) ── */
	const billing = $('[data-billing]');
	if (billing) {
		const p = plan('starter');
		$('[data-price]', billing).textContent = whole(p.monthly);
		$('[data-invoices]', billing).replaceChildren(
			...['December 12, 2026', 'November 12, 2026', 'October 12, 2026'].map((d) =>
				el(
					'tr',
					{},
					el('td', { textContent: d }),
					el('td', { textContent: p.name }),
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

	/* ── API cost estimate ── */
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

	/* ── Tabs that swap a panel ── */
	$$('[data-work]').forEach((box) => {
		const tabs = $$('[data-tab]', box);
		tabs.forEach((b) =>
			b.addEventListener('click', () => {
				press(tabs, b);
				$$('[data-tabpanel]', box).forEach(
					(p) => (p.hidden = p.dataset.tabpanel !== b.dataset.tab)
				);
			})
		);
	});

	/* ── Approve buttons and copyable messages ── */
	document.addEventListener('click', async (e) => {
		const ok = e.target.closest('[data-ok]');
		if (ok) {
			ok.textContent = 'Approved';
			ok.disabled = true;
		}
		const copy = e.target.closest('[data-copy]');
		if (!copy) return;
		try {
			await navigator.clipboard.writeText($('p', copy.parentElement).textContent);
			copy.textContent = 'Copied';
		} catch {
			copy.textContent = 'Select the text to copy it';
		}
	});

	/* ── Connected apps: search, and jump to a category ── */
	const library = $('[data-library]');
	if (library) {
		const search = $('#app-search');
		const found = $('[data-found]', library);
		const panels = $$('[data-catpanel]', library);
		const request = $('[data-request] a', library);
		const address = request.href;
		search.addEventListener('input', () => {
			const named = search.value.trim();
			const words = named.toLowerCase().split(/\s+/).filter(Boolean);
			let count = 0;
			panels.forEach((p) => {
				const hits = $$('[data-app]', p).filter((li) => {
					li.hidden = !words.every((w) => li.dataset.app.includes(w));
					return !li.hidden;
				});
				p.hidden = !hits.length;
				count += hits.length;
			});
			found.textContent = !named
				? ''
				: count
					? `${count} ${count === 1 ? 'app matches' : 'apps match'} “${named}”.`
					: `Nothing matches “${named}” yet. You can ask for it below.`;
			request.href = named ? `${address}%3A%20${encodeURIComponent(named)}` : address;
		});
		const buttons = $$('[data-cat]', library);
		buttons.forEach((b) =>
			b.addEventListener('click', () => {
				if (search.value) {
					search.value = '';
					search.dispatchEvent(new Event('input'));
				}
				buttons.forEach((x) => x.removeAttribute('aria-current'));
				b.setAttribute('aria-current', 'true');
				const p = panels.find((x) => x.dataset.catpanel === b.dataset.cat);
				p.scrollIntoView({ block: 'start' });
				$('h2', p).focus({ preventScroll: true });
			})
		);
	}

	/* ── The header turns solid once the page moves ── */
	const bar = $('.header');
	const stick = () => bar.classList.toggle('stuck', scrollY > 24);
	addEventListener('scroll', stick, { passive: true });
	stick();

	/* ── Example chats arrive one line at a time ── */
	const calm = matchMedia('(prefers-reduced-motion: reduce)');
	if ('IntersectionObserver' in window && !calm.matches && store.get('motion') !== 'off') {
		const seen = new IntersectionObserver(
			(entries) =>
				entries.forEach((e) => {
					if (!e.isIntersecting) return;
					seen.unobserve(e.target);
					$$('.thread > li', e.target).forEach((li, i) =>
						setTimeout(() => li.classList.add('shown'), 350 + i * 1100)
					);
				}),
			{ threshold: 0.35 }
		);
		$$('[data-play]').forEach((c) => {
			c.classList.add('waiting');
			seen.observe(c);
		});
	}

	/* ── One switch for everything that moves ── */
	const toggles = $$('[data-motion]');
	const motion = { stopped: store.get('motion') === 'off', changed: [] };
	const setMotion = () => {
		const says = motion.stopped ? 'Play animations' : 'Pause animations';
		document.documentElement.classList.toggle('still', motion.stopped);
		toggles.forEach((b) => {
			b.hidden = calm.matches;
			if (b.hasAttribute('aria-label')) b.setAttribute('aria-label', says);
			else b.textContent = says;
		});
		motion.changed.forEach((f) => f());
	};
	toggles.forEach((b) =>
		b.addEventListener('click', () => {
			motion.stopped = !motion.stopped;
			store.set('motion', motion.stopped ? 'off' : 'on');
			setMotion();
		})
	);
	calm.addEventListener('change', setMotion);
	setMotion();

	/* ── The parade of trades ──
	   Walks to the left in a circle, so there is always a next one. It waits while someone
	   holds it or uses the arrows, but not for a pointer that is only resting on it: the row
	   fills the window, so it would look stuck. Dragging, swiping and the arrow keys move it too. */
	const parade = $('[data-parade]');
	if (parade) {
		const items = $$('li', parade);
		const steer = $('[data-steer]');
		const PACE = 26; // pixels a second
		let step = 0;
		let view = 0;
		let at = null; // how far the row has walked
		let goal = null;
		let push = 0;
		let grip = null;
		let near = false;
		let waitUntil = 0;
		let last = 0;
		let frame = 0;
		const wrap = (x, n) => ((x % n) + n) % n;
		const place = () => {
			const all = step * items.length;
			const spare = (all - view) / 2;
			items.forEach((li, i) => {
				const x = wrap(i * step - at + spare, all) - spare;
				li.style.transform = `translate3d(${x - i * step}px, 0, 0)`;
			});
		};
		// Where the row stands when item n is in the middle.
		const middle = (n) => n * step + (step - view) / 2;
		const walking = () =>
			!motion.stopped && !calm.matches && !grip && !parade.matches(':focus-visible');
		const run = (now) => {
			frame = 0;
			const dt = Math.min(0.1, (now - last) / 1000);
			last = now;
			if (goal !== null) {
				at += (goal - at) * (1 - Math.exp(-9 * dt));
				if (Math.abs(goal - at) < 0.5) {
					at = goal;
					goal = null;
				}
			} else if (Math.abs(push) > 8 && !grip) {
				at += push * dt;
				push *= Math.exp(-3.5 * dt);
			} else if (walking() && now > waitUntil) at += PACE * dt;
			place();
			wake();
		};
		const wake = () => {
			const busy = goal !== null || (Math.abs(push) > 8 && !grip) || walking();
			if (frame || !near || !step || !busy) return;
			frame = requestAnimationFrame(run);
		};
		const start = () => {
			if (!frame) last = performance.now();
			wake();
		};
		const go = (by) => {
			const from = goal ?? at;
			const n = Math.round((from - middle(0)) / step) + by;
			push = 0;
			waitUntil = performance.now() + 6000;
			goal = middle(n);
			if (calm.matches || motion.stopped) {
				at = goal;
				goal = null;
				place();
			}
			start();
		};
		const measure = () => {
			const was = step ? (at - middle(0)) / step : 0;
			step = items[0].getBoundingClientRect().width;
			view = parade.clientWidth;
			if (!step) return;
			at = middle(was);
			goal = null;
			place();
			start();
		};
		parade.classList.add('live');
		steer.hidden = false;
		$$('[data-step]', steer).forEach((b) =>
			b.addEventListener('click', () => go(Number(b.dataset.step)))
		);
		parade.addEventListener('keydown', (e) => {
			const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
			if (!by) return;
			e.preventDefault();
			go(by);
		});
		parade.addEventListener('dragstart', (e) => e.preventDefault());
		parade.addEventListener('pointerdown', (e) => {
			if (e.button) return;
			grip = { x: e.clientX, t: e.timeStamp };
			goal = null;
			push = 0;
			parade.setPointerCapture(e.pointerId);
			parade.classList.add('held');
		});
		parade.addEventListener('pointermove', (e) => {
			if (!grip) return;
			const by = grip.x - e.clientX;
			const dt = Math.max(1, e.timeStamp - grip.t) / 1000;
			at += by;
			push = 0.7 * push + 0.3 * (by / dt);
			grip = { x: e.clientX, t: e.timeStamp };
			place();
		});
		const letGo = (e) => {
			if (!grip) return;
			if (e.timeStamp - grip.t > 80 || calm.matches) push = 0;
			push = Math.max(-2400, Math.min(2400, push));
			grip = null;
			waitUntil = performance.now() + 3000;
			parade.classList.remove('held');
			start();
		};
		parade.addEventListener('pointerup', letGo);
		parade.addEventListener('pointercancel', letGo);
		// A trackpad or a tilting wheel, sideways only: up and down still scrolls the page.
		parade.addEventListener(
			'wheel',
			(e) => {
				if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
				e.preventDefault();
				goal = null;
				push = 0;
				at += e.deltaX;
				waitUntil = performance.now() + 3000;
				place();
			},
			{ passive: false }
		);
		parade.addEventListener('blur', start);
		motion.changed.push(start);
		new ResizeObserver(measure).observe(parade);
		new IntersectionObserver(([e]) => {
			near = e.isIntersecting;
			start();
		}).observe(parade);
	}

	/* ── Scenes: play each loop while it is on screen ──
	   A loop is a video with colour on top and transparency below. One WebGL
	   canvas joins the halves and copies the result onto the page. Without
	   WebGL or video, or when less motion is asked for, the still stays.
	   Some browsers play the video but hand WebGL empty frames, so the still
	   only goes once something has really been drawn. */
	const unpack = (id, type) => {
		const packed = document.getElementById(id);
		if (!packed) return null;
		const bytes = Uint8Array.from(atob(packed.textContent), (ch) => ch.charCodeAt(0));
		return URL.createObjectURL(new Blob([bytes], { type }));
	};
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
			// Shrink here, not in the page: browsers scale a canvas roughly, which leaves jagged edges.
			const wide = Math.min(w, Math.round(canvas.clientWidth * devicePixelRatio) || w);
			const tall = Math.round((h * wide) / w);
			if (canvas.width !== wide || canvas.height !== tall) {
				canvas.width = wide;
				canvas.height = tall;
			}
			const c = canvas.getContext('2d');
			c.globalCompositeOperation = 'copy';
			c.imageSmoothingQuality = 'high';
			c.drawImage(g.canvas, 0, 0, wide, tall);
		};
	};
	const gl =
		sceneEls.length &&
		'IntersectionObserver' in window &&
		document.createElement('canvas').getContext('webgl', { preserveDrawingBuffer: true });
	const join = gl && joiner(gl);
	const probe =
		join && el('canvas', { width: 16, height: 16 }).getContext('2d', { willReadFrequently: true });
	const drawn = (canvas) => {
		probe.clearRect(0, 0, 16, 16);
		probe.drawImage(canvas, 0, 0, 16, 16);
		return probe.getImageData(0, 0, 16, 16).data.some((v, i) => i % 4 === 3 && v > 8);
	};
	if (probe) {
		const loops = new Map();
		let onScreen = [];
		let broken = false;
		let frame = 0;
		const addresses = {};
		const address = (name) =>
			(addresses[name] ??= unpack(`loop-${name}`, 'video/mp4') ?? `/_site/scenes/${name}.mp4`);
		const loopFor = (box) => {
			if (!loops.has(box)) {
				const video = el('video', { muted: true, loop: true, playsInline: true });
				video.src = address(box.dataset.scene);
				const canvas = el('canvas');
				canvas.setAttribute('aria-hidden', 'true');
				box.append(canvas);
				loops.set(box, { video, canvas, shown: -1, ok: false, blank: 0 });
			}
			return loops.get(box);
		};
		const moving = () => !motion.stopped && !broken && !calm.matches && onScreen.length > 0;
		// How many loops to redraw at once. A slow computer gets fewer, so its loops drop
		// pictures before the page itself starts to stutter.
		let most = 3;
		let before = 0;
		const tick = (now) => {
			frame = 0;
			const gap = now - before;
			before = now;
			if (gap > 30) most = Math.max(1, most - 1);
			else most = Math.min(8, most + 0.05);
			let left = Math.floor(most);
			onScreen.forEach((box) => {
				const one = loops.get(box);
				if (!one || one.video.readyState < 2 || one.video.currentTime === one.shown) return;
				if (left-- < 1) return;
				one.shown = one.video.currentTime;
				join(one.video, one.canvas);
				if (one.ok) return;
				one.ok = drawn(one.canvas);
				if (one.ok) box.classList.add('playing');
				else if (++one.blank > 30) giveUp();
			});
			// Whoever was first goes last next time, so all of them get a turn.
			if (onScreen.length > 1) onScreen.push(onScreen.shift());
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
		};
		// Back to the stills for good: no picture is coming, or the browser took WebGL away.
		const giveUp = () => {
			broken = true;
			sceneEls.forEach((box) => box.classList.remove('playing'));
			update();
		};
		gl.canvas.addEventListener('webglcontextlost', giveUp);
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
		motion.changed.push(update);
		update();
	}

	/* ── Single-file preview: one view per hash ── */
	const views = $$('[data-view]');
	if (views.length) {
		const stills = {};
		const show = () => {
			const id = decodeURIComponent(location.hash.slice(1));
			const view = views.find((v) => v.dataset.view === id) ?? views[0];
			$$('[data-still]', view).forEach((img) => {
				const name = img.dataset.still;
				img.src = stills[name] ??= unpack(`still-${name}`, 'image/webp');
				img.removeAttribute('data-still');
			});
			views.forEach((v) => (v.hidden = v !== view));
			document.body.dataset.page = view.dataset.view;
			$$('[data-nav]').forEach((a) =>
				a.dataset.nav === view.dataset.section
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
