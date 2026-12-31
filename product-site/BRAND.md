# Gumbley AI brand guide

For the product site, and the starting point for the app and the Gumbley
assistant when those are designed.

## The idea

Gumbley does the legwork. You keep the final say. Every page, message and screen
should make both halves true: work gets done, and the person can see it, change
it or stop it.

## Names

- **Gumbley AI** is the company's product: the chat app, the models and the API.
- **Gumbley** is the mascot and the personal assistant. On its own the name always
  means the assistant, so write "Gumbley AI" in full for the product, the plans and
  the chat app. Models are Gumbley Core, Reason and Local.
- **Gumbley has no gender.** Never write "he", "him", "his", "she" or "it" for
  Gumbley. Use the name ("Give Gumbley the late invoice"), or build the sentence
  around the work or the reader ("The reminder is written. You read it first").

## Logo

The logo is Gumbley's face, close up, in a square with soft corners. The blue hood
comes in over the top left, the eyes and smile sit low on the right, and the colour
falls from sky through cyan to mint. The name stands beside it in heavy, rounded letters that
are drawn, not typed.

- `assets/mark.svg` is the face and `assets/word.svg` the name. `assets/icon.svg` is
  the face for browser tabs: the eyes and smile are bigger, so they survive at 16
  pixels. The `icon-*.png` files are for browsers and phones that need a picture.
- Every version, with the name on light and dark, stacked, and in one colour, is in
  `design/logo/` at the top of the repository.
- On light the letters are navy, on dark they are white. The face doesn't change.
- Keep clear space of a quarter of the face's width. Don't recolour it, mirror it,
  tilt it, put it in a circle yourself or type the name in a font.
- In example chats the face is the profile picture, on its own without the name.

## Gumbley

Smooth, glossy jelly. The colour falls from royal blue at the crown through sky
and cyan to mint at the base. A thick hood grows from the back of the head and
flops over Gumbley's right side, with a pale rolled edge. Two small oval eyes, a
small smile set off to one side, paddle arms and two flat oval feet. No hands,
nose, eyebrows, cheeks, texture or clothes. Yellow glasses are the one
exception, for Gumbley Reason.

- Give every scene one job, and put the thing being worked on in front. A tool in
  use rests against the tip of a paddle.
- The big yellow button means "you decide". Use it only where a person approves
  something. Gumbley shows it to you and never presses it.
- A quick helper is small, a careful one is tall with glasses, and one that stays
  on our own servers sits in a house.
- Props are chunky and real: cardboard, paper with a lifted corner, a grocery bag
  with a zigzag top. Their colours are warm, so that Gumbley stays the only blue
  thing.
- Don't use Gumbley in errors or on billing pages.

## How Gumbley moves

- **Thinking:** one paddle up with a finger raised, the other across the middle.
- **Curious:** leans, arms out, and looks at the thing.
- **Delighted:** jumps with feet up, arms wide and mouth open.
- Things behave as they do on a real desk. Pages, books and calendars face
  Gumbley, not us. Writing starts at the far edge of the page and fills in toward
  the writer. Nothing moves until Gumbley moves it, and no paddle goes through
  anything.
- Gumbley always breathes, blinks about once a loop and looks at the work, then up
  at you when it's done.
- Gumbley is soft: a squash before a jump, a stretch in the air.
- Loops last seven to eleven seconds: two to five small things in turn, with a rest
  between them. Every loop has a still, and motion can be paused.
- The row of Gumbleys at work on the home page uses shorter loops of about five to seven
  seconds, because each one passes by. All eight are seen from the same spot, so
  Gumbley keeps one size from job to job and only the tools change.
- Example chats arrive one message at a time. The rows of short examples and the wheel
  of apps move slowly and stop under the pointer. The row of Gumbleys at work keeps
  going under it, because it fills the window and would look stuck. The pause button
  stops all of them. The row of Gumbleys also has arrows and can be dragged.

## Colour

All of it comes from the logo: the hood's royal blue, the face's cyan, the chin's
mint, and navy for words. Four fades carry the brand, each a slice of the logo:

| Fade  | From      | To        | Words on it | Use                                      |
| ----- | --------- | --------- | ----------- | ---------------------------------------- |
| Royal | `#1F49DC` | `#1669EC` | White       | The featured plan, order summary, panels |
| Cyan  | `#17B4F4` | `#1FDCDC` | Navy        | Panels, cards                            |
| Mint  | `#1FDCDC` | `#B4FA9C` | Navy        | "With Gumbley", step numbers, panels     |
| Navy  | `#101B47` | `#1F49DC` | White       | Panels, cards                            |

They are the same in light and dark. Everything around them is quiet:

| Role        | Light     | Dark      | Use                                  |
| ----------- | --------- | --------- | ------------------------------------ |
| Page        | `#FBFCFF` | `#0B1024` | Behind everything                    |
| Text        | `#101B47` | `#F3F6FF` |                                      |
| Quiet text  | `#525C80` | `#A6B1D2` |                                      |
| Main button | `#1550D6` | `#6DB4FF` | One main action per section          |
| Stone       | `#EFF3FC` | `#141B39` | Tools, lists, tables, words          |
| Tint        | `#DFEAFF` | `#1A2F6B` | The current choice, a job, "Drafted" |
| Approve     | `#FFC93C` | `#FFC93C` | Only the button that says yes        |
| Night       | `#0C1538` | `#0C1538` | Developers                           |

Where Gumbley stands on colour, use the whole logo as a light sky (`.fade` in
`site.css`): the top of the home page, the wheel of apps and the example scenes.
Royal and navy panels swallow a blue figure, so they hold a chat or a list
instead. No pale lime, lilac or aqua panels: they aren't in the logo.

## Type and shape

Gabarito 500 for headings and prices, large and tight. Figtree for everything
else. Sentence case. Buttons are full pills. Panels have 28 to 40 px corners, and
no border or shadow.

## Voice

Plain, warm, short. Talk to "you". Say what gets done, then who decides. Name real
tasks: a late invoice, a moved visit, a three-star review. No exclamation marks, no hype, no
invented numbers or customers. When something is a draft or a sample, say so next
to it. Write "Gumbley", never "he" and never "the AI".

## Chats on the page

Small pictures of a conversation do most of the explaining. The person's words are
blue and on the right, Gumbley's are pale and on the left. Keep each to five
messages or fewer. Work already done is a quiet line with an icon ("Checked open
invoices"). What needs a yes is a card with the exact words and a yellow button.

## Other companies' apps

Show an app by its own icon, the way a phone does: square, corners rounded by 23%,
never recoloured, stretched or redrawn. `content/app-icons.md` says where each icon
came from. Icons say what Gumbley works with. They must not suggest that a company
made or approved Gumbley, so the footer says who owns them, and an app that isn't
connected yet says "In development".

## Designing the Gumbley assistant

- **Show the steps.** List what it did in plain past tense: "Found the
  appointment".
- **Stop before anything leaves.** Messages, bookings and payments show the exact
  thing to be sent, editable, with one button to approve and one to refuse.
- **Name the action on the button.** "Approve message", not "OK".
- **Say when it doesn't know.** State the assumption and ask one question.
- **Keep Gumbley small in the work.** Large on a welcome screen, an avatar
  in a task, absent from errors and billing.
- **Motion.** Show what is being done with a scene: writing, reading, waiting at the
  button. Nothing moves when the device asks for less motion.
