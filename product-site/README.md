# Gumbley AI product site

The public pages for gumbley.ai. Open WebUI stays the app behind the login; this
folder shares no code with it.

```sh
node build.mjs             # dist/          what gets deployed
node build.mjs --preview   # dist-preview/  one HTML file, for sharing a draft
```

Node 22, no packages to install.

Add `--out <empty folder>` to write somewhere else. The build stops if a link
points at a page that doesn't exist.

| Path                           | Page                                                     |
| ------------------------------ | -------------------------------------------------------- |
| `/`                            | Landing page                                             |
| `/product`, `/product/…`       | What Gumbley does, and a page for each of 7 jobs         |
| `/apps`, `/apps/…`             | App library with search, and a page for each of 54 apps  |
| `/apps/for/…`                  | Apps grouped by result, such as getting paid             |
| `/use-cases`, `/use-cases/…`   | 4 follow-up jobs, with messages people can copy          |
| `/messaging`, `/messaging/…`   | iMessage and SMS, WhatsApp, Slack                        |
| `/compare`, `/compare/…`       | Gumbley beside 6 kinds of product                        |
| `/pricing`                     | Plans, credits, a sample month and billing questions     |
| `/partners`, `/ai-information` | Working with us, and plain facts for search and AI tools |
| `/models`, `/developers`       | Models and API rates, quick start and cost estimator     |
| `/signup`, `/billing`          | Plan choice, and a sample account                        |

## Where the words are

- `content/apps.mjs`: one entry per connected app. Add an entry and its page,
  its place in the library and its links appear.
- `content/pages.mjs`: jobs, use cases, messaging, comparisons and the home page.
- `content/catalog.json`: plans, prices, credits, models and rates.
- `views.mjs`: the layouts that turn those into pages.
- `pages/`: the four pages written by hand (models, developers, sign-up, billing).

The apps shown are ones we plan to connect. Each appears with its own icon, from
`assets/apps/<id>.webp`. The build stops if an app has no icon, or isn't on the
wheel once (`rings` in `content/apps.mjs`). `content/app-icons.md` says where the
icons came from. Being listed doesn't mean the maker endorses us, and the footer
says that names and logos belong to their owners.

## Scenes

Gumbley is made for this site with Blender, from the scripts in `art/`, after
the mascot artwork.
`art('name', 'Alt text')` in `views.mjs`, or `{{art:name|Alt text}}` in `pages/`,
places one: a still in `assets/art/`, and a loop
in `assets/scenes/` that `site.js` plays over it while it is on screen. The still
stays when a visitor asks their device for less motion, or presses "Pause
animations" in the footer, on the wheel of apps or under the row of Gumbleys at work.

`art/lib.py` builds Gumbley (body, hood, face, arms), `art/base.py` holds simple
props and `art/scenes.py` says what happens in each scene. The eight jobs in the home
page's row are in `art/trades.py`. They share one camera and one frame, so they aren't
cropped to their content the way the others are. A scene has two to five
acts. `art/plays.py` says how many frames each act has and how the acts play: once,
there and back, or backwards. Writing plays once, because text can't write itself
backwards. An act starts in the pose the one before it ended in, so a loop has no
jumps.

Things have to work the way they do on a real desk. Gumbley faces the camera, so
a page being written on is turned the same way: its top is the edge nearest the
camera, and the lines fill in from there toward Gumbley. Nothing moves unless
Gumbley moves it, and the paddles touch what they use without going through it.

To change a scene (it needs `pip install bpy numpy pillow` and ffmpeg):

```sh
cd art
OUT=/tmp/frames python3 scenes.py .5 8 12 12 write:1    # one quick draft frame of act 1
OUT=/tmp/frames python3 scenes.py 1.1 6 0 99 write      # every frame, about 20 minutes
python3 export.py /tmp/frames write                     # writes the still and the loop
```

## Change a price, a plan or a model

Edit `content/catalog.json`. Every page and calculator reads it. Some questions
and answers in `views.mjs` describe the same rules in words, so read those too
when a billing rule changes.

`preview: true` shows the banner across the top. Set it to `false` when the
prices and terms are final.

`connections: "planned"` makes every app page say "In development". Change it to
`"live"` only when people can really connect the apps.

## Security rules

These pages share an address with the app, so a script that ran here could act
as whoever is signed in. `nginx.conf` therefore sends a content security policy
that allows this site's own files and nothing else:

- No inline scripts, no `onclick=`, no `style=`. Put them in `site.js` and
  `site.css`. The browser silently drops them otherwise.
- No outside scripts, fonts, pictures or trackers.
- Put text on the page with `textContent`. `innerHTML` is refused.

`deploy/site.Dockerfile` pins nginx to an exact patched build, which means it
never updates itself. When [nginx publishes a fix](https://nginx.org/en/security_advisories.html),
change the version and digest there and rebuild.

## What isn't connected

- **Gumbley's work.** Texting, connecting apps, credits and approvals are
  described here but not built. Don't take payment for them before they work.
- **Payments.** Stripe is the chosen provider. `checkoutUrl` is `null`, so "Continue to payment" says that
  nothing was charged. Set it to a path on this site, such as `/checkout/start`,
  and the form posts JSON there with `plan`, `cycle` and `email`. It answers
  `{"url": "https://checkout.stripe.com/…"}`; any other site is refused. The
  endpoint must look up the price itself and never trust an amount from the
  browser, check the email itself, limit how often one address can call it, and
  treat an order as paid only when Stripe's signed webhook says so.
- **New accounts.** Access is granted by hand today. After a payment, something
  has to create the account and give it access.
- **Billing page.** Shows a sample account until it can read a real one.

## Putting it in front of the app

Both live on one domain. The proxy uses three rules:

1. The paths in the table above, everything under them, and `/_site/` go to this
   site. None of them is an Open WebUI route (checked against 0.14.3, which does
   use `/channels`, so the messaging pages are not called that). Check again
   before an Open WebUI upgrade.
2. `/` goes to Open WebUI when the request has a `token` or `oauth_session_id`
   cookie, and to this site when it has neither. `token` alone isn't enough: in
   0.14.3 it lasts 15 minutes and the app renews it, so someone coming back later
   has only `oauth_session_id`, which lasts as long as the sign-in. This only
   picks a page. The app still checks who they are.
3. Everything else goes to Open WebUI, as it does now.

The proxy should also drop the `Cookie` header on requests to this site, which
has no use for anyone's sign-in.

"Log in" links straight to `/oauth/oidc/login`, which starts the existing single
sign-on.

## Licence

Open WebUI's licence allows its branding to be replaced only up to 50 users in
any 30 days, unless there is an enterprise licence or written permission. See
"Licence" in `BRANDING.md`.

Paid plans launch with a 50-user cap until there is a licence. Everyone who uses
the app counts, staff and family included, and so does everyone on the Free plan.
Before sign-up opens, its back end has to refuse an account that would take the
app past 50. These static pages cannot count users.

Their licence page also says white-labelling for resale needs a licence. Open
WebUI has told Gumbley Technologies that this plan is fine; keep their reply on file.
