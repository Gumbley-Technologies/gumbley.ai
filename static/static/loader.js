/* Gumbley AI — brand loader.
 *
 * loader.js is Open WebUI's own extension point: src/app.html loads it with
 * `defer` from /static/loader.js, and upstream ships it empty. Using it means
 * the things below need no patch to app.html at all, so an upstream rewrite of
 * that file cannot undo them.
 *
 * 1. THE TAB TITLE BEFORE HYDRATION. app.html hard-codes <title>Open WebUI
 *    </title>; the Svelte app replaces it with the backend's WEBUI_NAME once
 *    it mounts. On a cold load that leaves the wrong name in the tab for as
 *    long as the bundle takes to boot.
 *
 * 2. THE ADDRESS-BAR / TASK-SWITCHER COLOUR. The inline script in app.html
 *    sets <meta name="theme-color"> to #171717 or #ffffff, and re-sets it
 *    whenever the OS theme flips. Setting it once here would be undone by
 *    that listener, so this observes the html class instead and re-applies.
 *
 * 3. THE WAY BACK TO THE WEBSITE. Signed-out visitors to / get the product site,
 *    but the app ends every sign-out on its own sign-in page, which links
 *    nowhere. So a finished sign-out goes on to /, and the sign-in page gets a
 *    link there (styled in branding/css/30-auth.css, which also shows it only
 *    while #auth-page exists).
 */
(function () {
	var BRAND = 'Gumbley AI';
	var DARK = '#0b1e2e'; /* --gaiBg  dark  */
	var LIGHT = '#f4f9fd'; /* --gaiBg  light */

	if (document.title === 'Open WebUI') {
		document.title = BRAND;
	}

	var meta = document.querySelector('meta[name="theme-color"]');
	if (!meta) return;

	function paint() {
		/* 0.14 lets each user pick their own background colour, which app.html
		 * puts in --app-bg along with a matching theme-color. Leave theirs. */
		if (document.documentElement.style.getPropertyValue('--app-bg')) return;

		var want = document.documentElement.classList.contains('dark') ? DARK : LIGHT;
		if (meta.getAttribute('content') !== want) {
			meta.setAttribute('content', want);
		}
	}

	paint();

	/* The class flips on theme change and on the system-theme listener; the
	 * attribute flips when app.html's own code writes it back. Watch both. */
	new MutationObserver(paint).observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['class']
	});
	new MutationObserver(paint).observe(meta, {
		attributes: true,
		attributeFilter: ['content']
	});
})();

(function () {
	var query = new URLSearchParams(location.search);

	/* `form` and `error` mean the visitor has to act on the sign-in page itself:
	 * the app sends people there with state=logout&form=signin to sign in again. */
	if (
		location.pathname === '/auth' &&
		query.get('state') === 'logout' &&
		!query.has('form') &&
		!query.has('error')
	) {
		location.replace('/');
		return;
	}

	var link = document.createElement('a');
	link.id = 'gumbley-website';
	link.href = '/';
	link.textContent = 'Back to website';
	link.addEventListener('click', function (event) {
		if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		/* Asked to sign in again, but still signed in: don't end that session. */
		if (new URLSearchParams(location.search).has('form')) return;
		event.preventDefault();

		/* / shows the app to anyone holding a sign-in cookie, even one that has
		 * stopped working, and scripts cannot remove it. Signing out does. */
		var left = false;
		function leave() {
			if (left) return;
			left = true;
			location.assign('/');
		}
		setTimeout(leave, 2000);
		fetch('/api/v1/auths/signout', { method: 'POST', credentials: 'same-origin' }).then(leave, leave);
	});
	document.body.insertBefore(link, document.body.firstChild);
})();
