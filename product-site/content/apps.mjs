// Every connected app. Each entry becomes a card on /apps and its own page at /apps/<id>.
// Its icon is assets/apps/<id>.webp. app-icons.md says where each one came from.
//
//   line    one sentence for the card            pitch   the sentence under the page title
//   lead    what Gumbley is like with this app        over    two sentences on how it works
//   read    what Gumbley can see                      change  what Gumbley can do, always after you say so
//   does    three jobs: [title, detail, what you'd text]
//   chat    a short example; lines that start with > are yours
//   key     true when the app connects with an API key instead of a sign-in

export const categories = {
	mail: ['Email and calendar', 'mail', 'royal'],
	crm: ['Clients and CRM', 'contact', 'navy'],
	docs: ['Docs and files', 'file-text', 'cyan'],
	social: ['Marketing and social', 'megaphone', 'mint'],
	chat: ['Messaging', 'message-circle', 'royal'],
	tasks: ['Tasks and projects', 'list-checks', 'navy'],
	notes: ['Meeting notes', 'mic', 'cyan'],
	money: ['Finance', 'receipt', 'mint'],
	web: ['Website', 'globe', 'royal'],
	news: ['Newsletters', 'newspaper', 'navy'],
	events: ['Events and venues', 'party-popper', 'cyan'],
	forms: ['Forms and databases', 'table', 'mint'],
	book: ['Scheduling', 'calendar-check', 'royal'],
	other: ['Other', 'heart-pulse', 'navy']
};

const app = (id, name, cat, rest) => ({ id, name, cat, ...rest });

export const apps = [
	/* ── Email and calendar ── */
	app('google', 'Google', 'mail', {
		line: 'Sorts Gmail, drafts replies and keeps Google Calendar straight.',
		pitch:
			'Gmail and Google Calendar in one connection, so the reply and the booking happen together.',
		lead: 'Gumbley reads the message, then looks at the calendar.',
		over: 'Most emails about work are really about a date. Gumbley checks your week before writing back, so the times on offer are times you have.',
		read: ['Emails and attachments', 'Your calendars and free times', 'Labels and threads'],
		change: [
			'Send an email you approved',
			'Add, move or cancel an event',
			'File and label messages'
		],
		does: [
			[
				'Finds the ones that matter',
				'Pulls out the emails waiting on you and leaves the rest where they are.',
				'Anything in my inbox I have to answer today?'
			],
			[
				'Writes the reply',
				'You get a draft that answers the question and offers open times.',
				'Tell Priya yes to the quote and offer two times next week.'
			],
			[
				'Looks after the calendar',
				'Moves the visit, tells the client and keeps travel time clear.',
				'Push my 3:00 to Thursday and let Owen know.'
			]
		],
		chat: [
			'Owen asked to move Tuesday’s visit. Thursday at 2:00 is free. Shall I offer it?',
			'> Yes please',
			'Sent. I moved the visit on your calendar too.'
		]
	}),
	app('apple', 'Apple iCloud', 'mail', {
		line: 'Keeps your iCloud calendar and contacts up to date.',
		pitch: 'Mention a booking or a new number and Gumbley puts it in iCloud.',
		lead: 'For people who run the day from an iPhone.',
		over: 'Gumbley works with the calendar and contacts already on your phone, so anything new shows up beside everything else. iCloud Mail isn’t part of this connection.',
		read: ['iCloud calendars and events', 'Contact names, numbers and addresses'],
		change: ['Add, move or remove an event', 'Add or correct a contact'],
		does: [
			[
				'Books it for you',
				'A sentence is enough. Gumbley works out the length and the place.',
				'Put the Hart walkthrough on Friday at 10:00, one hour.'
			],
			[
				'Spots a clash',
				'Tells you when two things land on the same hour.',
				'Is anything doubled up this week?'
			],
			[
				'Saves the new number',
				'Send the details from a text and Gumbley makes the contact.',
				'Save Lena Ortiz, 555 0142, she does the florals.'
			]
		],
		chat: [
			'> Put the Hart walkthrough on Friday at 10',
			'Done, Friday 10:00 to 11:00. You have a 9:30 across town. Want me to move that one?',
			'> Move it to 8:30'
		]
	}),
	app('outlook', 'Outlook', 'mail', {
		line: 'Reads and answers Outlook mail, and books your calendar.',
		pitch: 'Your Microsoft mail and calendar, handled from a text.',
		lead: 'The whole thread, in two lines.',
		over: 'Long email chains are where answers go missing. Gumbley reads to the bottom, tells you what is being asked, and has a reply ready.',
		read: ['Mail, folders and attachments', 'Calendar events and free times', 'Contacts'],
		change: [
			'Send a reply you approved',
			'Create, move or cancel a meeting',
			'Move mail to a folder'
		],
		does: [
			[
				'Sums up a long thread',
				'Who wants what, by when, and what you already promised.',
				'What did the Kessler thread end up deciding?'
			],
			[
				'Drafts in your tone',
				'Follows the way you already write to that person.',
				'Reply to Marta that we can start on the 14th.'
			],
			[
				'Sets up the meeting',
				'Finds a time that suits everyone in view.',
				'Find 30 minutes with Theo before Wednesday.'
			]
		],
		chat: [
			'The Kessler thread needs one thing from you: a start date.',
			'> Tell them the 14th',
			'Here’s the reply. Want to read it first?'
		]
	}),

	/* ── Clients and CRM ── */
	app('google-contacts', 'Google Contacts', 'crm', {
		line: 'Looks people up and keeps their details current.',
		pitch: 'Ask who someone is, or mention that their number changed.',
		lead: 'An address book that stays right.',
		over: 'Details change in emails and texts long before anyone updates a contact. Gumbley notices, and asks if you want the entry fixed.',
		read: ['Names, numbers and addresses', 'Notes and groups'],
		change: ['Add a contact', 'Update a detail', 'Merge a duplicate'],
		does: [
			[
				'Finds the person',
				'Half a name is usually enough.',
				'What’s the number for the tiler from last spring?'
			],
			[
				'Fixes old details',
				'New signature, new number, new entry.',
				'Update Sam’s email to the one from today.'
			],
			[
				'Clears duplicates',
				'Shows you the pairs before joining them.',
				'Do I have anyone saved twice?'
			]
		],
		chat: [
			'Sam wrote from a new address today. Update the contact?',
			'> Yes',
			'Updated. I kept the old one in the notes.'
		]
	}),
	app('honeybook', 'HoneyBook', 'crm', {
		line: 'Follows your HoneyBook projects, clients and messages.',
		pitch: 'Know where every client stands without opening each project.',
		lead: 'Gumbley keeps an eye on the quiet ones.',
		over: 'A project that goes silent usually needs one small nudge. Gumbley watches the stage each client is at and tells you who has been waiting.',
		read: ['Projects and their stage', 'Client messages', 'Contracts, invoices and payment status'],
		change: ['Send a client message you approved', 'Add a note or task to a project'],
		does: [
			[
				'Tells you what’s stuck',
				'A proposal nobody opened. A contract with one signature.',
				'Which clients are waiting on something from me?'
			],
			[
				'Catches you up',
				'The history of one client in a few lines, before you call.',
				'Remind me where we got to with the Ruiz wedding.'
			],
			[
				'Writes the nudge',
				'Short, friendly and ready for your OK.',
				'Follow up with everyone who hasn’t signed.'
			]
		],
		chat: [
			'Two proposals have been open for a week: Ruiz and Hale. Want a follow-up for each?',
			'> Show me',
			'Both drafts are ready. Approve them one at a time, or together.'
		]
	}),
	app('bonsai', 'Bonsai', 'crm', {
		line: 'Works with your Bonsai clients, projects and invoices.',
		pitch: 'Ask what is signed, what is unpaid and what is due.',
		lead: 'Your freelance desk, in one answer.',
		over: 'Contracts, time and invoices sit in different places in Bonsai. Gumbley reads across them, so one question gets one answer.',
		read: ['Clients and projects', 'Contracts and proposals', 'Invoices and tracked time'],
		change: ['Create a client or project', 'Draft an invoice', 'Send a reminder you approved'],
		does: [
			[
				'Sums up a project',
				'Hours used, money billed and what is left.',
				'How are we doing on the Fable rebrand?'
			],
			[
				'Prepares the invoice',
				'Fills it in from tracked time and waits for you.',
				'Draft last month’s invoice for Northside.'
			],
			[
				'Checks the paperwork',
				'Tells you if a contract is still unsigned.',
				'Has everyone signed for November?'
			]
		],
		chat: [
			'> Draft last month’s invoice for Northside',
			'It comes to 14.5 hours, with nothing billed yet. Want to look before it goes?',
			'> Yes, send it to me'
		]
	}),
	app('fireberry', 'Fireberry', 'crm', {
		line: 'Knows who’s who in Fireberry and where each deal stands.',
		pitch: 'Get the state of your pipeline by asking for it.',
		lead: 'The pipeline, without the clicking.',
		over: 'Gumbley looks up a company, a contact or a deal, then puts the outcome of your call back where the team will see it.',
		read: ['Contacts and companies', 'Deals and their stage', 'Notes and activity'],
		change: ['Update a deal', 'Add a note or follow-up', 'Create a contact'],
		does: [
			[
				'Looks up the deal',
				'Size, stage, owner and the last thing that happened.',
				'Where are we with Delmar?'
			],
			[
				'Logs the call',
				'Say how it went and Gumbley writes it up.',
				'Delmar wants a revised quote by Tuesday. Log it.'
			],
			[
				'Lists what’s slipping',
				'Deals nobody has touched lately, oldest first.',
				'Which deals have gone quiet this month?'
			]
		],
		chat: [
			'> Delmar wants a revised quote by Tuesday. Log it.',
			'Logged on the deal, with a follow-up for Tuesday morning. Move it to Negotiation?',
			'> Yes'
		]
	}),
	app('zoho-crm', 'Zoho CRM', 'crm', {
		line: 'Finds leads and deals, adds new ones and keeps notes tidy.',
		pitch: 'New leads go in, old ones stay current, and you do it by text.',
		lead: 'The record gets written while you drive.',
		over: 'CRMs go stale because updating them is one more job at the end of the day. Tell Gumbley what happened and the fields get filled in.',
		read: ['Leads, contacts and accounts', 'Deals and stages', 'Notes and tasks'],
		change: ['Add a lead', 'Update a deal or stage', 'Write a note or task'],
		does: [
			[
				'Adds the lead',
				'From an email, a form or a sentence.',
				'Add the woman from today’s site visit as a lead.'
			],
			[
				'Moves the deal',
				'Stage, amount and close date in one message.',
				'Mark Birchwood as won at $4,200.'
			],
			[
				'Preps the call',
				'Everything on file, short enough to read at a red light.',
				'What do I need to know before I call Hale?'
			]
		],
		chat: [
			'A new inquiry came in from the website: Dina Cole, kitchen refit. Add her as a lead?',
			'> Yes, and remind me to call at 4',
			'Added, and the reminder is set.'
		]
	}),

	/* ── Docs and files ── */
	app('google-drive', 'Google Drive', 'docs', {
		line: 'Finds the file and answers questions from what’s inside.',
		pitch: 'Ask for the document, or just for the fact that’s in it.',
		lead: 'You remember the job. Gumbley remembers the file name.',
		over: 'Gumbley searches the folders you share and reads what turns up. You get the answer, with a link to the page it came from.',
		read: ['Files and folders you share', 'The text inside documents and PDFs'],
		change: ['Save a file to a folder', 'Rename or move a file', 'Share a link you approved'],
		does: [
			[
				'Finds it fast',
				'Describe it the way you’d describe it to a colleague.',
				'Find the price list we used for spring.'
			],
			[
				'Reads it for you',
				'Quotes the line and tells you where it is.',
				'What does the venue contract say about cancelling?'
			],
			[
				'Files things away',
				'Attachments go to the right client’s folder.',
				'Save today’s signed contract in the Ruiz folder.'
			]
		],
		chat: [
			'> What does the venue contract say about cancelling?',
			'You can cancel for free until 60 days before. That’s section 9 of Venue contract.pdf.',
			'> Remind me a week ahead of that'
		]
	}),
	app('google-sheets', 'Google Sheets', 'docs', {
		line: 'Reads and updates your price lists, job logs and trackers.',
		pitch: 'Add a row or ask for a total, without opening the sheet.',
		lead: 'The spreadsheet, minus the squinting.',
		over: 'Plenty of businesses run on one good spreadsheet. Gumbley reads it as it is, with your columns and your names, and adds to it the way you do.',
		read: ['The sheets you share', 'Rows, columns and formulas'],
		change: ['Add or update a row', 'Create a new sheet'],
		does: [
			[
				'Adds the row',
				'Send the details in any order.',
				'Log 6 hours at Maple Street, $42 in materials.'
			],
			[
				'Answers from the numbers',
				'Totals, averages and comparisons in plain words.',
				'Which job cost us the most last month?'
			],
			[
				'Checks a price',
				'Reads it straight off your list.',
				'What do we charge for a two-storey clean?'
			]
		],
		chat: [
			'> Log 6 hours at Maple Street, $42 in materials',
			'Added to the October tab. Maple Street is now 2 hours over the estimate.',
			'> Good to know'
		]
	}),
	app('google-docs', 'Google Docs', 'docs', {
		line: 'Writes the quote or the proposal, then changes what you ask.',
		pitch: 'Say what the document needs to cover. Gumbley writes the first draft.',
		lead: 'A first draft beats a blank page.',
		over: 'Gumbley starts from a document you’ve already sent, so the new one looks and sounds like yours. Changes stay as suggestions until you accept them.',
		read: ['Documents you share', 'Comments and suggestions'],
		change: ['Create a document', 'Suggest an edit', 'Reply to a comment'],
		does: [
			[
				'Drafts the proposal',
				'From your notes and the last one that worked.',
				'Write a proposal for Hale based on the Ruiz one.'
			],
			[
				'Tightens the wording',
				'Shorter, clearer, same meaning.',
				'Cut the welcome guide to one page.'
			],
			[
				'Works through comments',
				'Lists what people asked for and drafts the fixes.',
				'What’s still open in the contract doc?'
			]
		],
		chat: [
			'> Write a proposal for Hale based on the Ruiz one',
			'Draft’s in your Drive. I left the price blank, because Hale has 40 more guests.',
			'> Make it $5,800'
		]
	}),
	app('google-slides', 'Google Slides', 'docs', {
		line: 'Builds a deck from your notes and edits the one you have.',
		pitch: 'Turn a page of notes into slides you’d be happy to show.',
		lead: 'Notes in, slides out.',
		over: 'Give Gumbley the point you want to make and the material. The new slides use your existing deck’s layout, so it still looks like your company.',
		read: ['Presentations you share', 'Text, notes and layouts'],
		change: ['Create a presentation', 'Add or edit a slide'],
		does: [
			[
				'Builds the deck',
				'One idea a slide, in an order that makes sense.',
				'Make 6 slides from my notes on the spring offer.'
			],
			[
				'Updates the numbers',
				'Same deck, new month.',
				'Put October’s figures in the monthly deck.'
			],
			['Writes the notes', 'A few lines to say on each slide.', 'Add speaker notes I can read out.']
		],
		chat: [
			'> Put October’s figures in the monthly deck',
			'Updated 3 slides. Sales are up, so I changed the headline on slide 2 as well. Keep it?',
			'> Keep it'
		]
	}),
	app('notion', 'Notion', 'docs', {
		line: 'Searches your Notion, and writes pages and entries.',
		pitch: 'Ask your workspace a question and get the answer, not ten pages.',
		lead: 'Gumbley knows which page it’s on.',
		over: 'Notion holds the answer to most team questions, somewhere. Gumbley finds it, tells you when it was last changed, and adds what’s missing.',
		read: ['Pages and databases you share', 'Comments'],
		change: ['Create or edit a page', 'Add or update a database entry', 'Leave a comment'],
		does: [
			[
				'Answers from your pages',
				'With a link, so you can check it.',
				'How do we handle a late cancellation?'
			],
			[
				'Writes it down',
				'Say it once and it becomes a page.',
				'Add a page on how we close up the shop.'
			],
			[
				'Keeps the board moving',
				'Updates status, owner and dates.',
				'Move the menu redesign to Done.'
			]
		],
		chat: [
			'> How do we handle a late cancellation?',
			'Half the fee under 24 hours, from the Policies page. It was last edited in March. Still right?',
			'> Yes'
		]
	}),
	app('dropbox', 'Dropbox', 'docs', {
		line: 'Finds and shares files, and saves client work where it belongs.',
		pitch: 'Get the right file to the right person from your phone.',
		lead: 'No more scrolling through “final_v3”.',
		over: 'Gumbley searches by what a file is about and when you used it, then makes a link for the person who needs it.',
		read: ['Files and folders you share', 'Shared links'],
		change: ['Save or move a file', 'Create a shared link you approved'],
		does: [
			[
				'Finds the version',
				'Tells you which one is newest.',
				'Which logo file did we send the printer?'
			],
			[
				'Shares the folder',
				'Shows you who will get access before it’s sent.',
				'Send the Hart gallery to the client.'
			],
			['Tidies up', 'Loose files go into the client’s folder.', 'File everything I uploaded today.']
		],
		chat: [
			'> Send the Hart gallery to the client',
			'That’s 212 photos, view only, to jo@hart.example. OK to share?',
			'> Go ahead'
		]
	}),

	/* ── Marketing and social ── */
	app('google-business-profile', 'Google Business Profile', 'social', {
		line: 'Watches your listing and drafts a reply to every review.',
		pitch: 'Each review gets an answer, and you read it first.',
		lead: 'Good review or bad, it gets a reply.',
		over: 'Gumbley tells you when a review lands and has a response ready. For the unhappy ones, the job is looked up first, so the reply is about what really happened.',
		read: ['Reviews and ratings', 'Listing details and hours'],
		change: ['Post a reply you approved', 'Update hours or details'],
		does: [
			[
				'Replies to reviews',
				'Specific, never the same line twice.',
				'Draft replies to this week’s reviews.'
			],
			[
				'Flags the bad ones',
				'You hear about it before your customers do.',
				'Tell me right away about anything under 4 stars.'
			],
			['Keeps hours right', 'Holidays included.', 'We’re closed on the 26th. Update Google.']
		],
		chat: [
			'New 3-star review from Theo: “Great work, but they were an hour late.” I drafted an apology. Want to see it?',
			'> Yes. Offer 10% off next time'
		]
	}),
	app('instagram', 'Instagram', 'social', {
		line: 'Writes captions and posts your photos once you approve.',
		pitch: 'Send the photo. Gumbley writes the caption and lines up the post.',
		lead: 'For work that’s worth showing.',
		over: 'Gumbley writes like you do, from the posts you already have. It needs a business or creator account, which is Instagram’s own rule for posting from other apps.',
		read: ['Your posts and captions', 'Likes, comments and reach'],
		change: ['Publish a post you approved'],
		does: [
			[
				'Writes the caption',
				'Three to choose from, in your voice.',
				'Caption this one. It’s the oak table for the Coles.'
			],
			['Posts it', 'Now, or at the time you pick.', 'Post it at 6 tonight.'],
			['Reads the results', 'What people liked, in one line.', 'Which posts did best this month?']
		],
		chat: [
			'> Caption this one. It’s the oak table for the Coles',
			'“Six chairs, one oak table, and a family that finally fits around it.” Post it at 6:00?',
			'> Love it. Yes'
		]
	}),
	app('linkedin', 'LinkedIn', 'social', {
		line: 'Drafts posts for your profile and publishes the ones you OK.',
		pitch: 'Turn a win at work into a post, without staring at the box.',
		lead: 'Gumbley starts it. You make it yours.',
		over: 'Share what happened this week and Gumbley drafts a post from it. Posts only go to your own profile, one approval at a time.',
		read: ['Your name and profile basics'],
		change: ['Publish a post you approved'],
		does: [
			[
				'Drafts from a sentence',
				'You say what happened. Gumbley finds the story.',
				'We finished the library job two weeks early.'
			],
			[
				'Shares a link',
				'With a line on why it’s worth reading.',
				'Share our guide to winter pruning.'
			],
			['Cuts the fluff', 'Takes out anything you’d never say.', 'Make it sound less like LinkedIn.']
		],
		chat: [
			'> We finished the library job two weeks early',
			'Here’s a short post about how the crew did it. No hashtags, like your last ones.',
			'> Post it tomorrow at 9'
		]
	}),
	app('typefully', 'Typefully', 'social', {
		line: 'Drafts and schedules posts for the networks you use in Typefully.',
		pitch: 'Fill your Typefully queue from a text.',
		lead: 'An idea at noon, a post by Friday.',
		over: 'Gumbley turns loose ideas into drafts and puts them in Typefully, where you can see the week. Nothing gets a time until you approve it.',
		read: ['Drafts and scheduled posts', 'Published posts'],
		change: ['Create or edit a draft', 'Schedule a post you approved'],
		does: [
			[
				'Saves the idea',
				'A half-thought becomes a draft.',
				'Post idea: why we stopped doing free quotes.'
			],
			[
				'Splits a long one',
				'One article into a short thread.',
				'Turn Monday’s newsletter into 5 posts.'
			],
			['Plans the week', 'Spreads them out and shows you the order.', 'What’s going out this week?']
		],
		chat: [
			'> Post idea: why we stopped doing free quotes',
			'Saved as a draft, 4 short posts. Thursday morning is empty. Want it there?',
			'> Yes'
		]
	}),
	app('planoly', 'Planoly', 'social', {
		line: 'Plans and schedules posts in Planoly, and reads how they did.',
		pitch: 'Keep the grid full without giving up Sunday night.',
		lead: 'The grid, planned while you work.',
		over: 'Send photos as you take them. Gumbley drafts the words, places them in your Planoly plan and shows you the week before anything is scheduled.',
		read: ['Your content plan', 'Post performance', 'Instagram messages in Planoly'],
		change: ['Draft or schedule a post you approved', 'Send a reply you approved'],
		does: [
			[
				'Fills the gaps',
				'Finds the empty days and suggests a photo.',
				'What’s missing from next week?'
			],
			[
				'Drafts replies',
				'For questions people ask in your messages.',
				'Anyone asking about prices?'
			],
			['Shares what worked', 'So you can do more of it.', 'What did people save the most?']
		],
		chat: [
			'Next Tuesday and Friday are empty. The blue kitchen photos haven’t been used yet.',
			'> Use two of those',
			'Drafted. Have a look at the captions.'
		]
	}),
	app('higgsfield', 'Higgsfield', 'social', {
		line: 'Makes images, video and audio in your Higgsfield account.',
		pitch: 'Describe the ad or the clip and get versions back to choose from.',
		lead: 'Gumbley briefs it. You pick the one.',
		over: 'Gumbley turns a plain request into a proper brief, runs it in your own Higgsfield account and brings back the results. It uses your Higgsfield credits, so you hear the cost first.',
		read: ['Your creations', 'Your Higgsfield credit balance'],
		change: ['Create an image, video or audio clip you approved'],
		does: [
			[
				'Makes a short clip',
				'From a photo of the real thing.',
				'Make a 6-second video of the new chair.'
			],
			[
				'Tries a few looks',
				'Three versions, side by side.',
				'Give me 3 backgrounds for the candle photo.'
			],
			[
				'Watches the spend',
				'Checks your balance before starting.',
				'How many credits do I have left?'
			]
		],
		chat: [
			'> Make a 6-second video of the new chair',
			'I’ll use your studio photo and a slow turn. It will use Higgsfield credits. Go ahead?',
			'> Go ahead'
		]
	}),
	app('metricool', 'Metricool', 'social', {
		line: 'Schedules posts in Metricool and explains the numbers.',
		pitch: 'Ask how your marketing did and get a sentence, not a dashboard.',
		lead: 'What the chart is trying to say.',
		over: 'Gumbley reads your social, competitor and ad figures in Metricool, tells you what changed and lines up the next posts.',
		read: ['Social and ad analytics', 'Competitor figures you track', 'Your planner'],
		change: ['Schedule or edit a post you approved'],
		does: [
			['Reports back', 'Up, down and the likely reason.', 'How did last week’s posts do?'],
			[
				'Checks the ads',
				'What you spent and what it brought in.',
				'Is the spring ad worth keeping on?'
			],
			['Picks a time', 'Based on when your people are around.', 'When should this go out?']
		],
		chat: [
			'> How did last week’s posts do?',
			'Reach was up. The before-and-after photo did most of the work. Want another one on Thursday?',
			'> Yes, find me a photo'
		]
	}),
	app('buffer', 'Buffer', 'social', {
		line: 'Adds, edits and removes posts in your Buffer queue.',
		pitch: 'Keep a full queue on every channel from one conversation.',
		lead: 'One idea, sized for each channel.',
		over: 'Say it once and Gumbley rewrites it for each place you post, puts the posts in Buffer and tells you when the queue is running low.',
		read: ['Channels and queues', 'Post results', 'Saved ideas'],
		change: ['Add or edit a queued post you approved', 'Remove a post'],
		does: [
			['Fills the queue', 'From ideas you’ve already saved.', 'Queue up five posts for next week.'],
			[
				'Pulls one back',
				'Plans change. Gumbley takes it out in time.',
				'Take down tomorrow’s post about the sale.'
			],
			['Warns you early', 'Before a channel goes quiet.', 'Tell me when I’m under three posts.']
		],
		chat: [
			'Your queue has two posts left. I can turn three saved ideas into drafts.',
			'> Do it',
			'Ready. Approve them all, or go one by one?'
		]
	}),

	/* ── Messaging ── */
	app('slack', 'Slack', 'chat', {
		line: 'Catches you up on channels and messages your team.',
		pitch: 'Find out what you missed, and answer it, without scrolling.',
		lead: 'The three messages that were for you.',
		over: 'Gumbley reads the channels you choose and picks out questions, decisions and anything with your name on it. Replies go out from your own account once you’ve said what to send.',
		read: ['Messages in the channels you choose', 'Channel names', 'People in your workspace'],
		change: ['Post a message you approved', 'Start a direct message'],
		does: [
			['Catches you up', 'A busy morning in a few lines.', 'What did I miss in the crew channel?'],
			['Finds the question', 'Who is stuck, and on what.', 'Is anyone waiting for me?'],
			[
				'Tells the team',
				'In the right channel, in your words.',
				'Tell the crew we start at 7 tomorrow.'
			]
		],
		chat: [
			'Marta asked in the crew channel whether the van is free on Friday.',
			'> Tell her it’s free after 12',
			'Posted in the thread.'
		]
	}),
	app('quo', 'Quo', 'chat', {
		line: 'Texts clients from your Quo business number.',
		pitch: 'Client texts, answered from your work number and approved by you.',
		lead: 'The missed call gets a text back.',
		over: 'Gumbley reads the texts and call logs on your Quo number and drafts the reply. Clients see your business number, the same as always.',
		read: ['Texts and call logs', 'Voicemail transcripts', 'Contacts'],
		change: ['Send a text you approved', 'Update a contact'],
		does: [
			[
				'Texts back a missed call',
				'While they still remember calling.',
				'Text back anyone I missed this morning.'
			],
			['Reads the voicemail', 'What they want and how soon.', 'What did the last voicemail say?'],
			[
				'Sends reminders',
				'The day before, from your number.',
				'Remind tomorrow’s clients about parking.'
			]
		],
		chat: [
			'You missed a call from Dina Cole. Her voicemail asks about Saturday.',
			'> Say we’re free at 11',
			'Here’s the text. Send it from your business number?'
		]
	}),

	/* ── Tasks and projects ── */
	app('google-tasks', 'Google Tasks', 'tasks', {
		line: 'Writes down the to-do and ticks it when it’s done.',
		pitch: 'Say it while you think of it, and it’s on the list.',
		lead: 'The list you’ll really use.',
		over: 'A task takes one text to add and one to finish. Gumbley puts the due date in and brings it up on the day.',
		read: ['Your task lists and due dates'],
		change: ['Add, edit or complete a task'],
		does: [
			['Adds it', 'With a date, if you mention one.', 'Order more clay before Friday.'],
			['Checks it off', 'Just say it’s done.', 'Clay’s ordered.'],
			['Reads the day', 'Only what’s due, in a sensible order.', 'What’s on my list today?']
		],
		chat: [
			'> Order more clay before Friday',
			'Added, due Thursday so it arrives in time.',
			'> Perfect'
		]
	}),
	app('asana', 'Asana', 'tasks', {
		line: 'Follows projects and tasks, and tells you what’s due.',
		pitch: 'Ask how a project is going and get a straight answer.',
		lead: 'Status, without the status meeting.',
		over: 'Gumbley reads across projects, and can tell you what’s late, who has too much on, and which task everything else is waiting for.',
		read: ['Projects, tasks and due dates', 'Owners and comments'],
		change: ['Create or update a task', 'Add a comment'],
		does: [
			['Gives you the status', 'Done, late and next.', 'How’s the shop opening going?'],
			['Hands out a task', 'With an owner and a date.', 'Give Theo the signage, due the 9th.'],
			['Finds the blocker', 'The one task holding up the others.', 'What’s holding us up?']
		],
		chat: [
			'> How’s the shop opening going?',
			'18 of 24 tasks are done. Signage is two days late, and the photos are waiting on it.',
			'> Ask Theo when it’ll be ready'
		]
	}),
	app('clickup', 'ClickUp', 'tasks', {
		line: 'Reads your lists, updates tasks and points out what’s late.',
		pitch: 'Move work along in ClickUp without opening ClickUp.',
		lead: 'Gumbley knows which list it goes on.',
		over: 'Gumbley learns how you’ve set up your spaces and lists, so “add it to the build” lands in the right place with the right status.',
		read: ['Spaces, lists and tasks', 'Statuses, owners and dates'],
		change: ['Create or update a task', 'Change a status', 'Add a comment'],
		does: [
			['Puts tasks in place', 'Right list, right status.', 'Add “order tiles” to the Cole build.'],
			['Shows what’s late', 'Worst first.', 'What’s overdue across everything?'],
			['Plans tomorrow', 'Suggests a list you could finish.', 'What should I do first tomorrow?']
		],
		chat: [
			'Three tasks are due today. “Order tiles” is the one that can’t wait.',
			'> Mark it done, I just did it',
			'Done. The other two can move to Wednesday. Shall I?'
		]
	}),
	app('trello', 'Trello', 'tasks', {
		line: 'Keeps your boards and cards moving.',
		pitch: 'Move a card, add a card or ask what’s on the board.',
		lead: 'The board looks after itself.',
		over: 'Say a job is finished and the card moves. Gumbley also reads the board back to you when you’re nowhere near it.',
		read: ['Boards, lists and cards', 'Due dates, members and checklists'],
		change: ['Create or move a card', 'Edit a card or checklist'],
		does: [
			[
				'Moves the card',
				'Say what happened. Gumbley knows which list.',
				'The Hart job is finished.'
			],
			['Adds a card', 'With the checklist you always use.', 'New job: Birch Lane, two bathrooms.'],
			['Reads the board', 'One list or all of them.', 'What’s in Waiting for Parts?']
		],
		chat: [
			'> The Hart job is finished',
			'Moved to Done. The checklist still says “send invoice.” Want me to draft it?',
			'> Yes'
		]
	}),
	app('jira', 'Jira', 'tasks', {
		line: 'Tracks projects and issues, and sums up the sprint.',
		pitch: 'Get the short version of a long list of tickets.',
		lead: 'Tickets, in plain words.',
		over: 'Gumbley reads issues and comments and explains where things stand, so the person asking doesn’t need to know Jira.',
		read: ['Projects, issues and sprints', 'Comments and history'],
		change: ['Create or update an issue', 'Add a comment'],
		does: [
			[
				'Sums up the sprint',
				'What’s finished and what won’t make it.',
				'Are we on track for Friday?'
			],
			[
				'Writes the ticket',
				'From a message or a screenshot.',
				'Log a bug: checkout fails on tablets.'
			],
			['Follows one issue', 'Tells you when it changes.', 'Tell me when the login fix ships.']
		],
		chat: [
			'> Are we on track for Friday?',
			'Mostly. Two of nine issues are still open, and one has no owner.',
			'> Give it to Lena'
		]
	}),
	app('connecteam', 'Connecteam', 'tasks', {
		key: true,
		line: 'Sees your team’s shifts and hours, so plans fit around them.',
		pitch: 'Know who’s working before you promise a date.',
		lead: 'Who’s on, who’s off, who’s near overtime.',
		over: 'Gumbley reads schedules and time clocks to answer staffing questions. Connecteam decides which of its plans can use an API key, so check yours first.',
		read: ['Shifts and schedules', 'Hours worked', 'Team members'],
		change: ['Nothing. This one is read only'],
		does: [
			['Checks who’s free', 'Before you take the job.', 'Who could cover Saturday?'],
			['Adds up hours', 'By person or by week.', 'How many hours did Sam do last week?'],
			[
				'Warns about overtime',
				'While you can still change the schedule.',
				'Is anyone close to 40 hours?'
			]
		],
		chat: [
			'> Who could cover Saturday?',
			'Marta and Theo are both off. Marta is at 38 hours, so Theo is the safer choice.',
			'> Text Theo'
		]
	}),

	/* ── Meeting notes ── */
	app('fellow', 'Fellow', 'notes', {
		line: 'Reads meeting notes and action items, and drafts agendas.',
		pitch: 'Go in with an agenda and come out with a list.',
		lead: 'The meeting before and the meeting after.',
		over: 'Gumbley writes the next agenda from what was left open last time, then tells you which action items are yours.',
		read: ['Notes and transcripts', 'Action items', 'Upcoming meetings'],
		change: ['Write an agenda you approved'],
		does: [
			[
				'Drafts the agenda',
				'Starting with what wasn’t finished.',
				'Agenda for Monday’s team meeting, please.'
			],
			[
				'Lists your actions',
				'Across every meeting, not only the last.',
				'What did I say I’d do this week?'
			],
			[
				'Checks what was said',
				'With the bit of the transcript to prove it.',
				'Did we agree on a launch date?'
			]
		],
		chat: [
			'> What did I say I’d do this week?',
			'Three things. The quote for Delmar is due first, tomorrow.',
			'> Draft the quote email'
		]
	}),
	app('granola', 'Granola', 'notes', {
		line: 'Uses your Granola notes to write the follow-up.',
		pitch: 'The call ends, and the follow-up is nearly written.',
		lead: 'From the notes to the next step.',
		over: 'Granola keeps the notes. Gumbley reads them and turns what was agreed into an email, a task or a date.',
		read: ['Meeting notes and summaries', 'Transcripts'],
		change: ['Nothing. This one is read only'],
		does: [
			[
				'Writes the follow-up',
				'Who, what and when, from the call.',
				'Send the Hales what we just agreed.'
			],
			['Remembers clients', 'What they told you last time.', 'What did Jo say about colours?'],
			['Pulls out dates', 'And offers to book them.', 'Any dates from today’s calls?']
		],
		chat: [
			'You just finished with the Hales. They want two options by Tuesday.',
			'> Draft the recap',
			'Ready. I put Tuesday on your calendar as well.'
		]
	}),
	app('omi', 'Omi', 'notes', {
		key: true,
		line: 'Finds what was agreed in the talks Omi recorded.',
		pitch: 'What you said out loud, turned into things that get done.',
		lead: 'You talked. Gumbley took the to-dos.',
		over: 'If you wear an Omi, Gumbley can read the summaries it makes and pull out promises, dates and names.',
		read: ['Conversation summaries', 'Transcripts and action items'],
		change: ['Nothing. This one is read only'],
		does: [
			[
				'Finds the promises',
				'The “I’ll send you that” moments.',
				'What did I promise people today?'
			],
			[
				'Makes the list',
				'Spoken ideas become tasks.',
				'Turn this morning’s walk into a to-do list.'
			],
			[
				'Jogs your memory',
				'Ask by person, place or day.',
				'What did the supplier say about delivery?'
			]
		],
		chat: [
			'You told the supplier you’d confirm the order by noon.',
			'> Draft that email',
			'Here it is, 40 boxes for delivery on the 12th.'
		]
	}),
	app('pocket', 'Pocket', 'notes', {
		key: true,
		line: 'Finds the part you need in a Pocket recording.',
		pitch: 'Record the site visit. Gumbley will write it up.',
		lead: 'Talk through the job, once.',
		over: 'Gumbley reads what your Pocket recorder captured and sorts it into notes, tasks and messages you can approve.',
		read: ['Recordings and transcripts', 'Summaries'],
		change: ['Nothing. This one is read only'],
		does: [
			[
				'Writes up the visit',
				'Measurements, materials and worries.',
				'Write up the Birch Lane visit.'
			],
			['Starts the quote', 'From what you said on site.', 'Make a quote from that recording.'],
			['Finds the moment', 'Searches by what was said.', 'What was the ceiling height again?']
		],
		chat: [
			'> Write up the Birch Lane visit',
			'Two bathrooms, 2.4 m ceilings, and you were worried about the pipes. Add that to the quote?',
			'> Yes'
		]
	}),
	app('fathom', 'Fathom', 'notes', {
		line: 'Reads recorded calls, summaries and transcripts.',
		pitch: 'Ask what was said on the call and get the exact line.',
		lead: 'No rewatching.',
		over: 'Gumbley looks through your Fathom recordings for the part you need, and drafts whatever comes next.',
		read: ['Recorded calls', 'Summaries, transcripts and action items'],
		change: ['Nothing. This one is read only'],
		does: [
			[
				'Quotes the call',
				'With the time, so you can listen back.',
				'What budget did they mention?'
			],
			['Sums it up', 'For someone who wasn’t there.', 'Give Lena the short version.'],
			[
				'Spots a pattern',
				'The same question across many calls.',
				'What do people keep asking about?'
			]
		],
		chat: [
			'> What budget did they mention?',
			'“Around six thousand, if it includes delivery.” That’s 14 minutes in.',
			'> Put that in the quote'
		]
	}),

	/* ── Finance ── */
	app('quickbooks', 'QuickBooks', 'money', {
		line: 'Checks invoices, bills and payments.',
		pitch: 'Ask who owes you, then ask Gumbley to do something about it.',
		lead: 'Gumbley knows what’s late, to the day.',
		over: 'Gumbley compares what you’ve billed with what has been paid. Reminders are drafted from the real invoice, so the amount and the date are always right.',
		read: ['Invoices, bills and payments', 'Customers', 'Reports'],
		change: ['Draft an invoice', 'Send a reminder you approved'],
		does: [
			['Lists what’s unpaid', 'Largest or oldest first.', 'Who owes us money?'],
			[
				'Chases it politely',
				'Firmer each time, and never rude.',
				'Remind everyone who’s over 14 days.'
			],
			[
				'Answers the money question',
				'In a sentence, with the figure.',
				'How did October compare with September?'
			]
		],
		chat: [
			'Three invoices are past due. The oldest is Birchwood, by 16 days.',
			'> Remind them',
			'Drafted. It mentions invoice 1042 and links to pay. Send?'
		]
	}),
	app('bank-accounts', 'Bank accounts and cards', 'money', {
		line: 'Reads balances and transactions. It can’t move money.',
		pitch: 'See if a payment has landed without logging in to the bank.',
		lead: 'Gumbley can look, but can’t touch.',
		over: 'You sign in with your bank through Plaid, so Gumbley never sees your password. The link is read only: no transfers, no payments.',
		read: ['Balances', 'Transactions and pending payments'],
		change: ['Nothing. This one is read only'],
		does: [
			['Confirms a payment', 'Matches it to the invoice.', 'Has the Hart deposit come in?'],
			[
				'Watches the balance',
				'And speaks up when it gets low.',
				'Tell me if we drop under $2,000.'
			],
			[
				'Finds the charge',
				'Subscriptions you forgot, for a start.',
				'What are we paying for every month?'
			]
		],
		chat: [
			'> Has the Hart deposit come in?',
			'Yes, $900 this morning. That covers invoice 1051.',
			'> Send them the start date'
		]
	}),
	app('freshbooks', 'FreshBooks', 'money', {
		line: 'Tracks invoices and payments, and drafts new ones for your OK.',
		pitch: 'Bill for the job before you’ve left the driveway.',
		lead: 'Finished the job? The invoice is next.',
		over: 'Say what you did and Gumbley drafts the invoice from your usual rates. When the money arrives, it’s marked paid.',
		read: ['Clients, invoices and payments', 'Expenses'],
		change: ['Create or send an invoice you approved', 'Mark an invoice paid'],
		does: [
			['Drafts the invoice', 'With your rates and terms.', 'Invoice the Coles for 9 hours.'],
			['Follows it up', 'On the day it’s late, not a month on.', 'Chase anything due last week.'],
			['Logs the expense', 'From a photo of the receipt.', 'Add this receipt to the Cole job.']
		],
		chat: [
			'> Invoice the Coles for 9 hours',
			'$675 at your usual rate, due in 14 days. Send it?',
			'> Send it'
		]
	}),
	app('link', 'Link', 'money', {
		line: 'Lets Gumbley buy things, with every total approved by you in Link.',
		pitch: 'Gumbley fills the basket. You approve the payment.',
		lead: 'Your card stays with Link.',
		over: 'When something needs buying, Gumbley finds it and sends the total to you in Link. Nothing is paid until you approve that exact amount. Buying comes with Pro and Ultra.',
		read: ['Purchases you made through Gumbley'],
		change: ['Ask you to approve a purchase'],
		does: [
			[
				'Reorders the usual',
				'Same item, best price around.',
				'Get two more boxes of the same gloves.'
			],
			['Shops around', 'Three choices and why.', 'Find a label printer under $150.'],
			['Keeps the receipt', 'And files it with the job.', 'Send that receipt to the bookkeeper.']
		],
		chat: [
			'> Get two more boxes of the same gloves',
			'$31.80 with delivery, arriving Thursday. I’ve sent it to Link for you to approve.',
			'> Approved'
		]
	}),
	app('gusto', 'Gusto', 'money', {
		line: 'Reads payroll dates, pay rates and time off.',
		pitch: 'Payroll answers, without digging through payroll.',
		lead: 'Payday questions, answered.',
		over: 'Gumbley reads your Gusto account so you can ask about dates, totals and time off. There’s no way to run payroll or change anyone’s pay.',
		read: ['Employees and contractors', 'Payroll runs and schedules', 'Time off'],
		change: ['Nothing. This one is read only'],
		does: [
			[
				'Warns you of the deadline',
				'Before payroll has to be in.',
				'When do I need to run payroll?'
			],
			['Checks time off', 'Who’s away, and when.', 'Is anyone off next week?'],
			['Adds it up', 'Total cost by month.', 'What did payroll come to in October?']
		],
		chat: [
			'Payroll is due by 4:00 tomorrow. Theo’s hours aren’t in yet.',
			'> Ask Theo for them',
			'Text drafted. Send it?'
		]
	}),
	app('kick', 'Kick', 'money', {
		line: 'Reads your books in Kick and sorts transactions when you say so.',
		pitch: 'Clear the uncategorized pile a few taps at a time.',
		lead: 'Little and often, so year end is easy.',
		over: 'Gumbley brings you the transactions Kick isn’t sure about and suggests where each belongs. You confirm, and it’s filed.',
		read: ['Transactions and categories', 'Invoices and bills'],
		change: ['Categorize a transaction you confirmed', 'Record an invoice, bill or journal entry'],
		does: [
			[
				'Asks the right question',
				'Only about the ones that aren’t clear.',
				'What needs a category?'
			],
			['Files the bill', 'From the email it came in.', 'Book this bill for March.'],
			['Explains a number', 'What’s in it, line by line.', 'Why is software so high this month?']
		],
		chat: [
			'Five transactions need a category. The $84 at Hill & Co looks like supplies. Right?',
			'> Yes, and the other Hill ones too',
			'Filed. Two left.'
		]
	}),

	/* ── Website ── */
	app('wix', 'Wix', 'web', {
		line: 'Reads forms, orders and bookings from your Wix site.',
		pitch: 'Your website’s messages stop waiting for you to log in.',
		lead: 'Someone filled in the form. Now what?',
		over: 'Gumbley sees new form entries, orders and bookings on your Wix site and gets the reply started. The site’s contacts and content can be updated when you ask.',
		read: ['Contacts and form entries', 'Store orders and bookings', 'Site content'],
		change: ['Update a contact, order or booking', 'Edit site content you approved'],
		does: [
			['Answers the form', 'While they’re still on the page.', 'Reply to new website inquiries.'],
			['Checks the orders', 'What needs to ship today.', 'Any orders to pack?'],
			[
				'Changes the page',
				'Small edits, without the editor.',
				'Put our winter hours on the contact page.'
			]
		],
		chat: [
			'New form entry from Jo Hart, who’s asking about a June date. You’re free on the 12th and 19th.',
			'> Offer both',
			'Reply drafted. Send it?'
		]
	}),

	/* ── Newsletters ── */
	app('flodesk', 'Flodesk', 'news', {
		line: 'Manages subscribers, segments and workflows.',
		pitch: 'New clients join the right list without you exporting anything.',
		lead: 'The list keeps itself.',
		over: 'Gumbley adds people who said yes, puts them in the right segment and tells you how the list is growing.',
		read: ['Subscribers and segments', 'Workflows'],
		change: ['Add or update a subscriber', 'Add someone to a segment or workflow'],
		does: [
			[
				'Adds the subscriber',
				'Only when they’ve agreed to it.',
				'Add Jo to the wedding list. She said yes.'
			],
			['Sorts the segments', 'By service, season or place.', 'Who’s on the spring list?'],
			[
				'Starts the welcome',
				'Puts them into the workflow you built.',
				'Start the welcome emails for Jo.'
			]
		],
		chat: [
			'Jo ticked “send me news” on the form. Add her to Weddings?',
			'> Yes',
			'Added, and the welcome emails have started.'
		]
	}),
	app('mixmax', 'Mixmax', 'news', {
		line: 'Finds the right Mixmax sequence and puts people on it.',
		pitch: 'Start the right sequence for the right person.',
		lead: 'Gumbley knows who’s already in one.',
		over: 'Gumbley checks where someone is before adding them, so nobody gets two sequences at once.',
		read: ['Sequences and recipients', 'Templates', 'Opens and replies'],
		change: ['Add someone to a sequence you approved', 'Send an email you approved'],
		does: [
			[
				'Starts a sequence',
				'After checking they’re not in another.',
				'Put Delmar in the renewal sequence.'
			],
			['Finds a template', 'And fills in the blanks.', 'Use the intro template for Hale.'],
			[
				'Reports replies',
				'Who answered, and what they said.',
				'Did anyone reply to the October emails?'
			]
		],
		chat: [
			'> Put Delmar in the renewal sequence',
			'Delmar replied to the last one on Monday. A personal note might be better. Draft it?',
			'> Good idea'
		]
	}),
	app('substack', 'Substack', 'news', {
		line: 'Reads subscribers, post results and revenue.',
		pitch: 'Find out what your readers liked, in plain words.',
		lead: 'What landed and what didn’t.',
		over: 'Gumbley reads the numbers on your publication and compares one post with the next. Substack only opens this to some publications, so check that yours qualifies.',
		read: ['Subscriber numbers', 'Post performance and traffic', 'Revenue'],
		change: ['Nothing. This one is read only'],
		does: [
			['Reviews a post', 'Against your usual numbers.', 'How did Sunday’s post do?'],
			[
				'Watches growth',
				'Joins, leaves and where they came from.',
				'Where are new readers finding us?'
			],
			[
				'Suggests the next one',
				'From what people read to the end.',
				'What should I write about next?'
			]
		],
		chat: [
			'> How did Sunday’s post do?',
			'More opens than usual. Most new readers came from one link in a gardening forum.',
			'> Send me the link'
		]
	}),
	app('mailchimp', 'Mailchimp', 'news', {
		line: 'Reads campaigns and audiences, and drafts the next email.',
		pitch: 'Get the monthly email out in the month it was meant for.',
		lead: 'Draft it, check it, done.',
		over: 'Gumbley starts from your last campaign and what’s new this month. The draft waits in Mailchimp until you press send.',
		read: ['Audiences and tags', 'Campaign results'],
		change: ['Create a draft campaign', 'Add or tag a contact'],
		does: [
			[
				'Drafts the campaign',
				'In your template, with this month’s news.',
				'Draft the November email about gift cards.'
			],
			['Compares results', 'Subject lines included.', 'Which subject line worked best?'],
			[
				'Tags people',
				'So the next email reaches the right ones.',
				'Tag everyone who bought a gift card.'
			]
		],
		chat: [
			'> Draft the November email about gift cards',
			'It’s in Mailchimp as a draft. I wrote two subject lines to choose from.',
			'> Use the shorter one'
		]
	}),

	/* ── Events and venues ── */
	app('gia', 'Gia', 'events', {
		line: 'Searches venues and rentals, and pictures the room restyled.',
		pitch: 'Show a client the room as it could look, before anything is booked.',
		lead: 'From “somewhere with trees” to three venues.',
		over: 'Gumbley takes the brief, searches Gia for venues and rental pieces, and brings back a shortlist. Room pictures are made to help you decide. They aren’t photos of the finished event.',
		read: ['Venues and details', 'Rental inventory'],
		change: ['Create a restyled picture of a space'],
		does: [
			[
				'Finds venues',
				'By guests, budget and feel.',
				'Outdoor venues for 120, under two hours away.'
			],
			[
				'Pictures the room',
				'Their space, your styling.',
				'Show the barn with long tables and linen.'
			],
			['Builds the rental list', 'Chairs, linens and how many.', 'What do we need to rent for 120?']
		],
		chat: [
			'> Show the barn with long tables and linen',
			'Here are two versions, one with string lights. Send both to the couple?',
			'> Both, please'
		]
	}),

	/* ── Forms and databases ── */
	app('airtable', 'Airtable', 'forms', {
		line: 'Finds the row you mean in Airtable, and fixes it.',
		pitch: 'Ask your base a question in ordinary words.',
		lead: 'Gumbley speaks spreadsheet, so you don’t have to.',
		over: 'Gumbley learns your tables and field names, then finds, adds or changes a record from one sentence.',
		read: ['Bases, tables and records you share'],
		change: ['Add or update a record'],
		does: [
			[
				'Finds the record',
				'By anything you remember about it.',
				'Which vendor did the lights in May?'
			],
			['Updates it', 'One field or several.', 'Mark the linens as returned.'],
			['Adds a new one', 'Every field filled that can be.', 'Add a vendor: Fern Florals, 555 0117.']
		],
		chat: [
			'> Which vendor did the lights in May?',
			'Halo Lighting. You rated them 5 out of 5. They’re free on the 12th too.',
			'> Ask for a quote'
		]
	}),
	app('google-forms', 'Google Forms', 'forms', {
		line: 'Builds forms and reads every response.',
		pitch: 'Describe the form, get the link, hear about the answers.',
		lead: 'Six questions people will answer.',
		over: 'Gumbley keeps forms short, because short ones get finished. When answers come in, you hear what they say, not only how many there are.',
		read: ['Your forms and responses'],
		change: ['Create or edit a form'],
		does: [
			[
				'Builds the form',
				'From a sentence about what you need.',
				'Make a form for wedding inquiries.'
			],
			[
				'Reads the answers',
				'And picks out the ones to act on.',
				'Anything urgent in today’s responses?'
			],
			['Sums up feedback', 'What people said most.', 'What did clients think of the new menu?']
		],
		chat: [
			'> Make a form for wedding inquiries',
			'Done, with six questions. Want me to draft a reply each time someone fills it in?',
			'> Yes'
		]
	}),
	app('tally', 'Tally', 'forms', {
		key: true,
		line: 'Reads your form submissions as they come in.',
		pitch: 'A new submission becomes a reply, a lead or a task.',
		lead: 'Gumbley opens each one, so you don’t have to.',
		over: 'Gumbley reads new Tally submissions, works out what each person wants and suggests the next step.',
		read: ['Forms and submissions'],
		change: ['Nothing. This one is read only'],
		does: [
			['Tells you who wrote', 'And what they’re after.', 'Any new submissions?'],
			['Starts the reply', 'From their own answers.', 'Answer the ones asking about dates.'],
			['Passes it on', 'Into your CRM or task list.', 'Add today’s submissions as leads.']
		],
		chat: [
			'New submission: a 30th birthday, 60 guests, 8 March. You’re free that day.',
			'> Reply with the menu',
			'Drafted, with the menu attached.'
		]
	}),
	app('stencil', 'Stencil', 'forms', {
		line: 'Knows your Stencil tools and drafts the next change.',
		pitch: 'Ask for a change to your app, look at it, then publish.',
		lead: 'Small changes, without a rebuild.',
		over: 'Gumbley reads the app you’ve made, drafts the change you describe and shows it to you. It’s published when you say so.',
		read: ['Your apps and how they’re built'],
		change: ['Draft a change', 'Build or publish when you approve'],
		does: [
			['Drafts the change', 'From one sentence.', 'Add a phone number to the booking screen.'],
			['Explains the app', 'What happens when someone taps that.', 'Where do new bookings go?'],
			['Publishes it', 'After you’ve looked.', 'Looks good. Publish it.']
		],
		chat: [
			'> Add a phone number to the booking screen',
			'The draft is ready. I made it optional so people don’t get stuck. Publish?',
			'> Publish'
		]
	}),

	/* ── Scheduling ── */
	app('acuity', 'Acuity Scheduling', 'book', {
		line: 'Books, moves and cancels appointments.',
		pitch: 'Reschedule a client from wherever you are standing.',
		lead: 'Gumbley knows your rules.',
		over: 'Gumbley works with the appointment types, lengths and gaps you’ve set in Acuity, so nobody ends up booked over lunch.',
		read: ['Appointments and open times', 'Client details and intake forms'],
		change: ['Book or move an appointment', 'Cancel one you approved'],
		does: [
			[
				'Fills a gap',
				'Finds who wanted an earlier slot.',
				'Mia cancelled at 2. Who could take it?'
			],
			['Moves it', 'And tells the client.', 'Move Sam to next week, same time.'],
			['Preps the day', 'Who’s coming, with their intake notes.', 'Who’s in tomorrow?']
		],
		chat: [
			'Mia cancelled her 2:00. Lena asked for something sooner last week.',
			'> Offer it to her',
			'Text drafted. I’ll book it if she says yes.'
		]
	}),
	app('calendly', 'Calendly', 'book', {
		line: 'Lists your bookings, sends links and cancels when you ask.',
		pitch: 'The right booking link, sent to the right person.',
		lead: 'One link, one person, one time.',
		over: 'Gumbley picks the event type that fits and can make a link that works once. You also get a warning when the day fills up.',
		read: ['Event types and booked events', 'Invitee details'],
		change: ['Create a single-use link', 'Cancel a booking you approved'],
		does: [
			[
				'Sends the link',
				'With a line about what it’s for.',
				'Send Dina a link for a 20-minute call.'
			],
			['Reads the week', 'Who’s booked and why.', 'What calls do I have on Thursday?'],
			['Clears a day', 'Cancels and offers another time.', 'I’m sick. Cancel today’s calls.']
		],
		chat: [
			'> I’m sick. Cancel today’s calls',
			'That’s three calls. I’ll apologize and send each one a new link. OK?',
			'> Thank you, yes'
		]
	}),

	/* ── Other ── */
	app('oura', 'Oura', 'other', {
		line: 'Reads sleep, readiness and activity from your ring.',
		pitch: 'Plan the day around how you slept.',
		lead: 'Your body’s part of the schedule too.',
		over: 'Gumbley can see your sleep and readiness scores and take them into account when you plan. That isn’t medical advice, and never will be.',
		read: ['Sleep, readiness and activity', 'Heart rate'],
		change: ['Nothing. This one is read only'],
		does: [
			['Adds it to the brief', 'One line with your morning update.', 'How did I sleep?'],
			['Suggests a lighter day', 'If you’d like one.', 'Is there anything I can move today?'],
			['Shows the trend', 'Weeks, not one bad night.', 'Am I sleeping better this month?']
		],
		chat: [
			'Short night: 5 hours 10. Your 8:00 call could move to 11:00.',
			'> Please ask them',
			'Message drafted. Send it?'
		]
	})
];

// The four goal pages, /apps/for/<id>.
export const outcomes = [
	{
		id: 'answering-leads',
		icon: 'inbox',
		card: 'Answer every lead',
		cardText: 'Gumbley sees the inquiry, checks your dates and drafts the first reply.',
		title: 'Be the first to write back',
		text: 'People ask a few businesses at once, and the first useful answer often gets the job. Connect the places your inquiries arrive and Gumbley will have a reply waiting.',
		apps: [
			'google',
			'outlook',
			'instagram',
			'wix',
			'tally',
			'google-forms',
			'quo',
			'zoho-crm',
			'honeybook'
		],
		close: 'Who wrote to you today?'
	},
	{
		id: 'managing-bookings',
		icon: 'calendar-check',
		card: 'Keep bookings straight',
		cardText: 'Gumbley offers open times, moves visits and sends the reminder.',
		title: 'A calendar that looks after itself',
		text: 'Bookings, changes and reminders all touch the same calendar. Connect it, along with your booking tool, and Gumbley keeps the two in step.',
		apps: ['google', 'outlook', 'apple', 'calendly', 'acuity', 'quo', 'connecteam', 'gia'],
		close: 'What’s on for tomorrow?'
	},
	{
		id: 'getting-paid',
		icon: 'receipt',
		card: 'Get paid sooner',
		cardText: 'Gumbley spots the late invoice and writes the reminder nobody enjoys writing.',
		title: 'Finish the job, then get the money',
		text: 'Gumbley checks what’s been billed against what’s come in, then drafts the reminder. You read it before your client does.',
		apps: [
			'quickbooks',
			'freshbooks',
			'bank-accounts',
			'kick',
			'bonsai',
			'honeybook',
			'gusto',
			'link'
		],
		close: 'Who still owes you?'
	},
	{
		id: 'collaborating',
		icon: 'users',
		card: 'Keep the team moving',
		cardText: 'Gumbley follows tasks and channels, and tells you what needs a decision.',
		title: 'Know what everyone’s waiting on',
		text: 'Work stalls when one person is waiting and nobody notices. Gumbley reads the boards and channels you connect and brings you the bits that are stuck.',
		apps: [
			'slack',
			'asana',
			'clickup',
			'trello',
			'jira',
			'google-tasks',
			'notion',
			'connecteam',
			'fellow'
		],
		close: 'What’s holding things up?'
	}
];

// The wheel on the home page and on /apps, from the middle outwards. Every app is on it once.
const inner = [
	'google',
	'slack',
	'quickbooks',
	'instagram',
	'notion',
	'outlook',
	'google-drive',
	'mailchimp',
	'calendly',
	'trello',
	'linkedin'
];
const middle = [
	'google-sheets',
	'dropbox',
	'jira',
	'wix',
	'apple',
	'asana',
	'honeybook',
	'freshbooks',
	'google-docs',
	'airtable',
	'gusto',
	'clickup',
	'substack',
	'google-forms',
	'quo',
	'google-tasks',
	'buffer',
	'zoho-crm'
];
const outer = [
	'google-business-profile',
	'bonsai',
	'fireberry',
	'google-slides',
	'gia',
	'typefully',
	'planoly',
	'higgsfield',
	'metricool',
	'connecteam',
	'fellow',
	'granola',
	'omi',
	'pocket',
	'fathom',
	'bank-accounts',
	'link',
	'kick',
	'flodesk',
	'mixmax',
	'tally',
	'google-contacts',
	'stencil',
	'acuity',
	'oura'
];
export const rings = [inner, middle, outer];
