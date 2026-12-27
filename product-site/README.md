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
| `/product`, `/product/…`       | What Gumshoe does, and a page for each of 7 jobs         |
| `/apps`, `/apps/…`             | App library with search, and a page for each of 54 apps  |
| `/apps/for/…`                  | Apps grouped by result, such as getting paid             |
| `/use-cases`, `/use-cases/…`   | 4 follow-up jobs, with messages people can copy          |
| `/messaging`, `/messaging/…`   | iMessage and SMS, WhatsApp, Slack                        |
| `/compare`, `/compare/…`       | Gumshoe beside 6 kinds of product                        |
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

The apps shown are ones we plan to connect. Being listed doesn't mean the maker
endorses us, so they appear as plain letter tiles. Use a company's logo only
where its brand rules allow it.

## Scenes

Gumshoe is made for this site with Blender, from the scripts in `art/`, after
the mascot artwork.
`art('name', 'Alt text')` in `views.mjs`, or `{{art:name|Alt text}}` in `pages/`,
places one: a still in `assets/art/`, and a loop
in `assets/scenes/` that `site.js` plays over it while it is on screen. The still
stays when a visitor asks their device for less motion, or presses "Pause
animations" in the footer.

`art/lib.py` builds Gumshoe (body, hood, face, arms), `art/base.py` holds simple
props, and `art/scenes.py` says what happens in each scene. A scene has three acts
(the `S_` function is act 0, the `A_` function acts 1 and 2). Each act starts
from the same pose and is played there and back, so a loop runs for about eleven
seconds. The three models share one scene with two acts. `hero`, `herom` and `row` are not on a page today, so only their scripts
are kept. To change one (it needs `pip install bpy numpy pillow` and
ffmpeg):

```sh
cd art
OUT=/tmp/frames python3 scenes.py .5 8 0 12 12 write:1                 # one quick draft frame
OUT=/tmp/frames python3 scenes.py .9 8 0 0 24 write:0 write:1 write:2  # all three acts, about 20 minutes
python3 export.py /tmp/frames write                                    # writes the still and the loop
```

The page needs `media-src 'self'` if a content security policy is set.

## Change a price, a plan or a model

Edit `content/catalog.json`. Every page and calculator reads it. Some questions
and answers in `views.mjs` describe the same rules in words, so read those too
when a billing rule changes.

`preview: true` shows the banner across the top. Set it to `false` when the
prices and terms are final.

`connections: "planned"` makes every app page say "In development". Change it to
`"live"` only when people can really connect the apps.

## What isn't connected

- **Gumshoe's work.** Texting him, connecting apps, credits and approvals are
  described here but not built. Don't take payment for them before they work.
- **Payments.** Stripe is the chosen provider. `checkoutUrl` is `null`, so "Continue to payment" says that
  nothing was charged. Set it to a checkout endpoint and the form goes there with
  `plan`, `cycle` and `email`. The endpoint must look up the price
  itself and never trust an amount from the browser.
- **New accounts.** Access is granted by hand today. After a payment, something
  has to create the account and give it access.
- **Billing page.** Shows a sample account until it can read a real one.

## Putting it in front of the app

Both live on one domain. The proxy uses three rules:

1. The paths in the table above, everything under them, and `/_site/` go to this
   site. None of them is an Open WebUI route (checked against 0.14.3, which does
   use `/channels`, so the messaging pages are not called that). Check again
   before an Open WebUI upgrade.
2. `/` goes to this site when the request has no `token` cookie, and to Open
   WebUI when it does. Open WebUI sets that cookie at login, so people who are
   signed in still land in their chats.
3. Everything else goes to Open WebUI, as it does now.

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
