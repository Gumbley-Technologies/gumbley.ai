# Gumbley AI brand guide

For the product site, and the starting point for the app and the Gumbley
assistant when those are designed.

## The idea

Gumbley does the legwork. You keep the final say. Every page, message and screen
should make both halves true: work gets done, and the person can see it, change
it or stop it.

## Names

- **Gumbley AI** is the company's product: the chat app, the models and the API.
- **Gumbley** is the mascot and the personal assistant. He is "he". On its own the
  name always means him, so write "Gumbley AI" in full for the product, the plans
  and the chat app. Models are Gumbley Core, Reason and Local.

## Logo

The logo is Gumbley's face, close up, in a square with soft corners. His blue hood
comes in over the top left, his eyes and smile sit low on the right, and the colour
falls from sky to lime. The name stands beside it in heavy, rounded letters that
are drawn, not typed.

- `assets/mark.svg` is the face and `assets/word.svg` the name. `assets/icon.svg` is
  the face for browser tabs: the eyes and smile are bigger, so they survive at 16
  pixels. The `icon-*.png` files are for browsers and phones that need a picture.
- Every version, with the name on light and dark, stacked, and in one colour, is in
  `design/logo/` at the top of the repository.
- On light the letters are navy, on dark they are white. The face doesn't change.
- Keep clear space of a quarter of the face's width. Don't recolour it, mirror it,
  tilt it, put it in a circle yourself or type the name in a font.
- In example chats the face is his picture, on its own without the name.

## Gumbley

He is smooth, glossy jelly. The colour falls from royal blue at the crown through
sky and aqua to lime at the base. A thick hood grows from the back of his head
and flops over his right side, with a pale rolled edge. He has two small oval
eyes, a small smile set off to one side, paddle arms and two flat oval feet.
Never give him hands, a nose, eyebrows, cheeks, texture or clothes. Yellow
glasses are the one exception, for Gumbley Reason.

- Give every scene one job, and put the thing being worked on in front. What he
  uses rests against the tip of a paddle.
- The big yellow button means "you decide". Use it only where a person approves
  something. He shows it to you and never presses it himself.
- A quick helper is small, a careful one is tall with glasses, and one that stays
  on our own servers sits in a house.
- Props are chunky and real: cardboard, paper with a lifted corner, a grocery bag
  with a zigzag top. Their colours are warm, so that he stays the only blue thing.
- Don't use him in errors or on billing pages.

## How he moves

- **Thinking:** one paddle up with a finger raised, the other across his middle.
- **Curious:** he leans, arms out, and looks at the thing.
- **Delighted:** he jumps with his feet up, arms wide and mouth open.
- Things behave as they do on a real desk. Pages, books and calendars face him, not
  us. He writes from the far edge of the page toward himself. Nothing moves until
  he moves it, and no paddle goes through anything.
- He always breathes, blinks about once a loop and looks at his work. When the work
  is done he looks up at you.
- He is soft. He squashes before a jump and stretches in the air.
- Loops last seven to eleven seconds: two to five small things in turn, with a rest
  between them. Every loop has a still, and motion can be paused.
- Example chats arrive one message at a time. Nothing else on the page moves unless
  it is a row of short examples, and those stop under the pointer.

## Colour

All of it comes from him: his blues, his aqua and his lime, with navy for words.

| Role        | Light     | Dark      | Use                           |
| ----------- | --------- | --------- | ----------------------------- |
| Page        | `#FBFCFF` | `#0B1024` | Behind everything             |
| Text        | `#101B47` | `#F3F6FF` |                               |
| Quiet text  | `#525C80` | `#A6B1D2` |                               |
| Main button | `#1550D6` | `#6DB4FF` | One main action per section   |
| Stone       | `#EFF3FC` | `#141B39` | Tools, lists, tables          |
| Lime        | `#DCF8BD` | `#24401C` | Reading, the featured plan    |
| Lilac       | `#E3DFFF` | `#2C2760` | Writing                       |
| Sky         | `#D3E6FF` | `#16305F` | Planning, everyday use        |
| Aqua        | `#C3F4EE` | `#0C4350` | Teams, the current choice     |
| Ground      | `#BDEEF0` | `#0D3346` | The end of every page         |
| Approve     | `#FFC93C` | `#FFC93C` | Only the button that says yes |
| Night       | `#0C1538` | `#0C1538` | Developers                    |

Two skies use Gumbley's own fade: the top of the home page, and the end of every
page, where he looks over the edge of the footer. Panels and buttons stay flat.

## Type and shape

Gabarito 500 for headings and prices, large and tight. Figtree for everything
else. Sentence case. Buttons are full pills. Panels have 28 to 40 px corners, flat
colour, and no border or shadow.

## Voice

Plain, warm, short. Talk to "you". Say what gets done, then who decides. Name real
tasks: a late invoice, a moved visit, a three-star review. No exclamation marks, no hype, no
invented numbers or customers. When something is a draft or a sample, say so next
to it. Write "he" for Gumbley, never "the AI".

## Chats on the page

Small pictures of a conversation do most of the explaining. The person's words are
blue and on the right, his are pale and on the left. Keep each to five messages or
fewer. What he did on his own is a quiet line with an icon ("Checked open
invoices"). What needs a yes is a card with the exact words and a yellow button.
Other companies' apps are letter tiles in our colours, not their logos.

## Designing the Gumbley assistant

- **Show the steps.** List what it did in plain past tense: "Found the
  appointment".
- **Stop before anything leaves.** Messages, bookings and payments show the exact
  thing to be sent, editable, with one button to approve and one to refuse.
- **Name the action on the button.** "Approve message", not "OK".
- **Say when it doesn't know.** State the assumption and ask one question.
- **Keep him small in the work.** Large on a welcome screen, an avatar
  in a task, absent from errors and billing.
- **Motion.** Show what he is doing with a scene: writing, reading, waiting at the
  button. Nothing moves when the device asks for less motion.
