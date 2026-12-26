# Gumbley AI product site

The public pages for gumbley.ai. Open WebUI stays the app behind the login; this
folder shares no code with it.

```sh
node build.mjs             # dist/          what gets deployed
node build.mjs --preview   # dist-preview/  one HTML file, for sharing a draft
```

Node 22, no packages to install.

| Path         | Page                                            |
| ------------ | ----------------------------------------------- |
| `/`          | Landing page                                    |
| `/pricing`   | Plans, yearly cost, API rates and an estimator  |
| `/models`    | Models, quick start, API rates                  |
| `/assistant` | Gumbley, the assistant in development           |
| `/signup`    | Plan choice and order summary                   |
| `/billing`   | Plan, usage, card and invoices (sample account) |

## Change a price, a plan or a model

Edit `content/catalog.json`. Every page and calculator reads it. The question
and answer text in `pages/` describes the same rules in words, so read those too
when a billing rule changes.

`preview: true` shows the banner across the top. Set it to `false` when the
prices and terms are final.

## What isn't connected

- **Payments.** `checkoutUrl` is `null`, so "Continue to payment" says that
  nothing was charged. Set it to a checkout endpoint and the form goes there with
  `plan`, `cycle`, `seats` and `email`. The endpoint must look up the price
  itself and never trust an amount from the browser.
- **New accounts.** Access is granted by hand today. After a payment, something
  has to create the account and give it access.
- **Billing page.** Shows a sample account until it can read a real one.

## Putting it in front of the app

Both live on one domain. The proxy needs three rules:

1. `/pricing`, `/models`, `/assistant`, `/signup`, `/billing` and `/_site/` go to
   this site. None of them is an Open WebUI route.
2. `/` goes to this site when the request has no `token` cookie, and to Open
   WebUI when it does. Open WebUI sets that cookie at login, so people who are
   signed in still land in their chats.
3. Everything else goes to Open WebUI, as it does now.

"Log in" links straight to `/oauth/oidc/login`, which starts the existing single
sign-on.

## Licence

Open WebUI's licence allows its branding to be replaced only up to 50 users in
any 30 days, unless there is an enterprise licence or written permission. See
"Licence" in `BRANDING.md`. Settle that before selling plans past that number.
