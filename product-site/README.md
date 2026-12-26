# Gumbley AI product site

The public pages for gumbley.ai. Open WebUI stays the app behind the login; this
folder shares no code with it.

```sh
node build.mjs             # dist/          what gets deployed
node build.mjs --preview   # dist-preview/  one HTML file, for sharing a draft
```

Node 22, no packages to install.

| Path          | Page                                                     |
| ------------- | -------------------------------------------------------- |
| `/`           | Landing page with three examples people can change       |
| `/chat`       | The chat app: files, writing, privacy controls, phone    |
| `/assistant`  | Gumbley, the assistant in development                    |
| `/models`     | Models, a chooser and API rates                          |
| `/developers` | Quick start, cost estimator and key safety               |
| `/business`   | Team plan and a calculator that uses the visitor's input |
| `/pricing`    | Plans, yearly cost, API rates and billing questions      |
| `/signup`     | Plan choice and order summary                            |
| `/billing`    | Plan, usage, card and invoices (sample account)          |

## Scenes

The characters are made for this site with Blender, from the scripts in `art/`.
`{{art:name|Alt text}}` in a page places one: a still in `assets/art/`, and a loop
in `assets/scenes/` that `site.js` plays over it while it is on screen. The still
stays when a visitor asks their device for less motion, or presses "Pause
animations" in the footer.

`art/lib.py` builds Gumbley (body, sugar, face, arms), `art/base.py` holds simple
props, and each `S_` function in `art/scenes.py` says what happens in a scene as
`p` runs from 0 to 1. To change one (it needs `pip install bpy numpy pillow` and
ffmpeg):

```sh
cd art
OUT=/tmp/frames python3 scenes.py .5 8 0 12 12 write    # one quick draft frame
OUT=/tmp/frames python3 scenes.py .9 8 0 0 24 write     # all frames, about 10 minutes
python3 export.py /tmp/frames write                     # writes the still and the loop
```

The page needs `media-src 'self'` if a content security policy is set.

## Change a price, a plan or a model

Edit `content/catalog.json`. Every page and calculator reads it. The question
and answer text in `pages/` describes the same rules in words, so read those too
when a billing rule changes.

`preview: true` shows the banner across the top. Set it to `false` when the
prices and terms are final.

## What isn't connected

- **Payments.** Stripe is the chosen provider. `checkoutUrl` is `null`, so "Continue to payment" says that
  nothing was charged. Set it to a checkout endpoint and the form goes there with
  `plan`, `cycle`, `seats` and `email`. The endpoint must look up the price
  itself and never trust an amount from the browser.
- **New accounts.** Access is granted by hand today. After a payment, something
  has to create the account and give it access.
- **Billing page.** Shows a sample account until it can read a real one.

## Putting it in front of the app

Both live on one domain. The proxy needs three rules:

1. `/chat`, `/assistant`, `/models`, `/developers`, `/business`, `/pricing`,
   `/signup`, `/billing` and `/_site/` go to this site. None of them is an Open WebUI route.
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
the app counts, staff and family included, and so does each Team seat. Before
`checkoutUrl` is set, the sign-up back end has to refuse a purchase that would
take the app past 50. These static pages cannot count users.

One point needs a written answer from Open WebUI before the first sale. The
licence text allows replaced branding up to 50 users without mentioning sales,
but their licence page says white-labelling for resale needs a licence.
