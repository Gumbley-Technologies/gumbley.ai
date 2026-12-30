# Where the app icons came from

Each file in `assets/apps/` is the app's own icon, unchanged apart from its size
(144 by 144 pixels). Collected on 30 December 2026. The names and logos belong to
the companies. They are here only to say which apps Gumbley works with.

| Source                                                       | Apps                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Apple App Store listing                                      | acuity, airtable, asana, buffer, clickup, dropbox, fellow, fireberry, freshbooks, gia, gmail, google, google-calendar, google-docs, google-drive, google-sheets, google-slides, google-tasks, granola, gusto, instagram, jira, link, linkedin, mailchimp, metricool, notion, omi, oura, outlook, pocket, quickbooks, slack, substack, trello, zoho-crm |
| Google Play listing                                          | calendly, wix                                                                                                                                                                                                                                                                                                                                          |
| The icon the company's own website gives phones and browsers | apple (icloud.com), bonsai, connecteam, fathom, flodesk, higgsfield, honeybook, kick, mixmax, planoly, quo, stencil, tally, typefully                                                                                                                                                                                                                  |
| Google's own product icons, on white                         | google-business-profile, google-contacts, google-forms                                                                                                                                                                                                                                                                                                 |

Names that are easy to mix up: Kick is the bookkeeping app (kick.co), Fathom the
meeting notes app (fathom.ai), Pocket the conversation recorder (Open Vision
Engineering), Link is Link by Stripe, Quo used to be OpenPhone, and Gia is the
event design app (meetgia.ai).

Bank accounts aren't one company, so `views.mjs` draws a plain bank icon.

To add one: save a square 144 pixel WebP with no rounded corners as
`assets/apps/<id>.webp`, and add the app to `rings` in `apps.mjs`.
