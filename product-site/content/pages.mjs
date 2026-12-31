// Words for the product, use case, messaging and comparison pages. views.mjs lays them out.
//
// Chat lines:  '> text' is you, '+ icon|text' is a step Gumbley took, plain text is Gumbley,
//              { to, via, text } is a draft waiting for your OK, { job, when } is a repeating job,
//              { rows: [[name, detail, status, tone]] } is a short list. Tones: done, wait.

export const controls = [
	[
		'hand',
		'Nothing leaves without you',
		'Every message, booking and invoice stops at a draft. You send it, change it or say no.'
	],
	[
		'pen-line',
		'It still sounds like you',
		'Gumbley learns from what you’ve already written, down to how you sign off.'
	],
	[
		'eye',
		'You pick what’s visible',
		'Connect one app or ten. Disconnect any of them and Gumbley’s access ends straight away.'
	]
];

/* ── Product ── */
export const features = [
	{
		id: 'email',
		name: 'Email',
		icon: 'mail',
		card: 'Gumbley reads the inbox, finds what needs you and drafts the replies.',
		h1: 'Your inbox, already sorted',
		sub: 'Gumbley reads what came in, tells you what matters and has the replies drafted.',
		chat: [
			'+ mail|Read 23 new emails',
			'Four of these need you. The other 19 can wait.',
			{
				rows: [
					['Dina Cole', 'Wants a quote for Saturday', 'Drafted', 'done'],
					['Owen Hale', 'Asking to move the visit', 'Drafted', 'done'],
					['City permits', 'Needs a signature', 'Needs you', 'wait']
				]
			},
			'> Show me Dina’s'
		],
		whatTitle: 'What happens to your email',
		what: 'Gumbley connects to Gmail or Outlook and reads new messages as they arrive. The replies are in your tone, the times on offer come from your calendar, and each one stays a draft until you say send.',
		exTitle: 'A question comes in at 7:40',
		exText:
			'The answer is written before you’ve found your glasses. You read it, fix a word if you like, and say yes.',
		ex: [
			'Dina Cole wants a price for Saturday, three rooms.',
			{
				to: 'Dina Cole',
				via: 'Gmail',
				text: 'Hi Dina, Saturday works. Three rooms would be $240, and we’d arrive at 9:00. Shall I hold the spot for you?'
			},
			'> Send it',
			'Sent. I pencilled in Saturday at 9:00.'
		],
		steps: [
			['Connect your mail', 'Sign in with Google or Microsoft. It takes one screen.'],
			['Gumbley sorts and drafts', 'What needs you comes first, each with a reply ready.'],
			['You send', 'Say yes, edit it, or ask for a different answer.']
		],
		blocks: [
			[
				'Puts the urgent ones on top',
				'New work, unhappy clients and anything with a deadline. Newsletters stay where they are.',
				['google', 'outlook'],
				[['mail', 'Dina Cole', 'New job, wants a reply today']]
			],
			[
				'Looks things up first',
				'Gumbley checks your price list and your calendar, so the answer has a number and a date in it.',
				['google-sheets', 'google-drive'],
				[
					['table', 'Price list, row 14', 'Three rooms, $240'],
					['calendar-days', 'Saturday 9:00', 'Open']
				]
			],
			[
				'Remembers who went quiet',
				'If someone doesn’t answer, Gumbley brings them back up with a short follow-up.',
				['google'],
				[['clock', 'Owen Hale', 'No reply in 4 days. Draft ready']]
			],
			[
				'Files the attachment',
				'Contracts, receipts and photos go to the right folder.',
				['google-drive', 'dropbox'],
				[['file-check', 'Signed contract.pdf', 'Saved in Hale']]
			]
		],
		more: ['scheduling', 'daily-brief', 'approvals'],
		faq: [
			[
				'Which email accounts can I use?',
				'Gmail and Outlook, including Google Workspace and Microsoft 365. iCloud Mail isn’t supported.'
			],
			[
				'Will Gumbley answer people without asking?',
				'No. A reply is a draft until you approve it, every time.'
			],
			[
				'Can Gumbley read my whole inbox?',
				'Only the account you connect. You can disconnect it at any time.'
			],
			[
				'Will it sound like me?',
				'Gumbley learns from emails you’ve sent. If the tone is wrong, say so once and it’s remembered.'
			],
			[
				'What about attachments?',
				'Gumbley can read documents and PDFs, and save them to Drive or Dropbox if you connect those.'
			]
		],
		closeTitle: 'What’s waiting in your inbox?',
		closeText: 'Connect your mail and Gumbley starts with today.'
	},
	{
		id: 'scheduling',
		name: 'Scheduling',
		icon: 'calendar-check',
		card: 'Gumbley books visits, moves them and reminds people to turn up.',
		h1: 'A full calendar without the back and forth',
		sub: 'Text the change. Gumbley finds the time, moves the booking and tells the client.',
		chat: [
			'+ calendar-days|Checked tomorrow',
			{
				rows: [
					['Hart, walkthrough', '9:00', 'Reminded', 'done'],
					['Hale, fitting', '11:30', 'Wants to move', 'wait'],
					['Cole, first visit', '2:00', 'Reminded', 'done']
				]
			},
			'Owen Hale can’t make 11:30. You’re free on Thursday at 1:00.',
			'> Offer Owen that'
		],
		whatTitle: 'What happens to your schedule',
		what: 'Gumbley works with Google, Outlook or iCloud calendars and with booking tools such as Calendly and Acuity. Ask for a booking, a move or a reminder, and the message to the client is drafted along with the change.',
		exTitle: 'Moving a visit takes two texts',
		exText:
			'Gumbley checks your week, picks a gap that leaves time to drive there, and writes to the client.',
		ex: [
			'> Move Hale to Thursday',
			'You’re free at 1:00 and at 3:30. 1:00 is closer to your morning job.',
			{
				to: 'Owen Hale',
				via: 'Quo',
				text: 'Hi Owen, no problem at all. Would Thursday at 1:00 suit you instead?'
			},
			'> Yes',
			'Sent. I’ll move it as soon as Owen agrees.'
		],
		steps: [
			['Connect your calendar', 'And your booking tool, if you use one.'],
			['Text the change', 'In whatever words you’d use with a colleague.'],
			['Approve the message', 'The booking and the note to the client go together.']
		],
		blocks: [
			[
				'Offers times you really have',
				'Gumbley looks at the calendar before writing to anyone.',
				['google', 'outlook', 'apple'],
				[['calendar-days', 'Thursday 1:00', 'Open for 2 hours']]
			],
			[
				'Moves and cancels',
				'The booking changes where it lives, so nothing is out of step.',
				['acuity', 'calendly'],
				[
					['repeat', 'Hale, Tuesday to Thursday', 'Waiting for your OK'],
					['calendar-check', 'Cole, Friday 2:00', 'Confirmed']
				]
			],
			[
				'Sends the reminder',
				'The day before, with the address and where to park.',
				['quo', 'google'],
				[['bell', 'Reminder to Jo Hart', 'Goes out at 4:00 if you approve']]
			],
			[
				'Protects your day',
				'Say no calls before 9:00, or an hour for lunch, and Gumbley sticks to it.',
				['google'],
				[['sun', 'Lunch, 12:30 to 1:30', 'Kept free every day']]
			]
		],
		more: ['email', 'daily-brief', 'jobs'],
		faq: [
			['Do my clients need an app?', 'No. They get an ordinary email or text from you.'],
			[
				'Can Gumbley move appointments alone?',
				'Gumbley suggests the change and drafts the message. Both happen once you approve.'
			],
			['Which calendars work?', 'Google Calendar, Outlook and iCloud.'],
			[
				'Do I still need Calendly or Acuity?',
				'Keep them if clients book themselves. Gumbley works inside them.'
			],
			['What if two things clash?', 'Gumbley tells you, and suggests which one is easier to move.']
		],
		closeTitle: 'Who’s on the calendar tomorrow?',
		closeText: 'Connect it and Gumbley checks for you.'
	},
	{
		id: 'invoices-and-payments',
		name: 'Invoices and payments',
		icon: 'receipt',
		card: 'Gumbley drafts the invoice, watches for the money and chases it kindly.',
		h1: 'Get paid without having to nag',
		sub: 'Gumbley knows which invoices are late and writes the reminder, so you don’t have to work up to it.',
		chat: [
			'+ receipt|Checked open invoices',
			'Two are late. Birchwood by 16 days, Delmar by 3.',
			'I’d remind Birchwood today and give Delmar until Friday.',
			'> Agreed. Show me Birchwood'
		],
		whatTitle: 'What happens to your invoices',
		what: 'Gumbley reads QuickBooks, FreshBooks or Kick and compares what you’ve billed with what has arrived. Invoices and reminders are drafted with the real amount and date. Your money stays where it is.',
		exTitle: 'The reminder nobody likes writing',
		exText:
			'Friendly the first time, clearer the second. You see the wording before your client does.',
		ex: [
			'Birchwood is 16 days late on invoice 1042, $1,180.',
			{
				to: 'Birchwood Studio',
				via: 'QuickBooks',
				text: 'Hi Marta, a quick note that invoice 1042 for $1,180 was due on the 3rd. Here’s the link to pay. If something’s wrong with it, just tell me.'
			},
			'> Send it',
			'Sent. If it isn’t paid by Friday, I’ll bring it up again.'
		],
		steps: [
			['Connect your books', 'QuickBooks, FreshBooks, Kick, or a read-only bank link.'],
			['Gumbley checks every day', 'New payments, late invoices and jobs you haven’t billed.'],
			['You approve each one', 'Invoices and reminders go out after you’ve read them.']
		],
		blocks: [
			[
				'Drafts the invoice',
				'From the job, the hours and your usual rates.',
				['quickbooks', 'freshbooks'],
				[['receipt', 'Cole, 9 hours', '$675, ready to check']]
			],
			[
				'Knows when it’s paid',
				'Gumbley matches the deposit to the invoice and tells you.',
				['bank-accounts'],
				[
					['check', 'Hart deposit', '$900 arrived this morning'],
					['receipt', 'Invoice 1051', 'Marked paid']
				]
			],
			[
				'Chases in the right order',
				'Oldest and largest first, with a gap between reminders.',
				['quickbooks'],
				[['clock', 'Birchwood', '16 days late, second reminder']]
			],
			[
				'Shows the month',
				'What came in, what’s owed and what’s due out.',
				['quickbooks', 'kick'],
				[['wallet', 'October so far', '$8,400 in, $1,560 owed']]
			]
		],
		more: ['jobs', 'email', 'approvals'],
		faq: [
			[
				'Can Gumbley take money from my account?',
				'No. Bank connections are read only. A payment can be seen, never made.'
			],
			[
				'Which accounting tools work?',
				'QuickBooks, FreshBooks and Kick. HoneyBook and Bonsai cover invoices too.'
			],
			[
				'Will clients know it’s Gumbley?',
				'Reminders go out from your own account, in your words, after you approve them.'
			],
			[
				'Is this bookkeeping?',
				'Not quite. Gumbley handles invoices and reminders. Your bookkeeper still closes the books.'
			],
			['Can I stop reminders for one client?', 'Yes. Say so, and that client is left alone.']
		],
		closeTitle: 'Who hasn’t paid you yet?',
		closeText: 'Connect your books and ask.'
	},
	{
		id: 'reviews',
		name: 'Reviews',
		icon: 'star',
		card: 'Gumbley asks for a review after each job and drafts a reply to every one.',
		h1: 'More reviews, and an answer for each',
		sub: 'Ask at the right moment, and reply with something better than “Thanks!”',
		chat: [
			'+ star|2 new reviews on Google',
			'Jo Hart left 5 stars and mentioned Theo by name.',
			'Sam left 3. Liked the work, but had to wait an hour.',
			'> Reply to both. Say sorry to Sam'
		],
		whatTitle: 'What happens to your reviews',
		what: 'Gumbley watches your Google Business Profile. A finished job gets a drafted request for a review, and a new review gets a drafted reply. Bad ones reach you straight away.',
		exTitle: 'A three-star review, handled well',
		exText: 'Gumbley looks up the job first, so the apology is about what happened.',
		ex: [
			'Sam’s visit was booked for 9:00. The van arrived at 10:05.',
			{
				to: 'Sam',
				via: 'Google',
				text: 'Sam, you’re right, an hour is too long to wait and we should have called. I’m sorry. I’d like to make it up to you on the next visit. Rosa'
			},
			'> Post it',
			'Posted. I also made a note to call when the van runs late.'
		],
		steps: [
			['Connect your listing', 'Sign in to Google Business Profile.'],
			[
				'Gumbley asks and watches',
				'Requests go out after a finished job, and new reviews come to you.'
			],
			['You approve the reply', 'Nothing is posted in public without your OK.']
		],
		blocks: [
			[
				'Asks at the right time',
				'The day after the job, while they’re still pleased.',
				['google-business-profile', 'quo'],
				[['send', 'Review request to Jo', 'Drafted for tomorrow']]
			],
			[
				'Replies to each one',
				'By name, about their job. No copy and paste.',
				['google-business-profile'],
				[
					['star', 'Jo Hart, 5 stars', 'Reply drafted'],
					['star', 'Sam, 3 stars', 'Needs you']
				]
			],
			[
				'Warns you early',
				'A low rating comes to your phone, not to a report.',
				['google-business-profile'],
				[['bell', 'New 2-star review', 'Sent to you at 6:12']]
			],
			[
				'Finds the pattern',
				'What people praise and what they put up with.',
				['google-sheets'],
				[['quote', 'Said most often', '“On time”, 14 reviews']]
			]
		],
		more: ['email', 'jobs', 'approvals'],
		faq: [
			['Can Gumbley write reviews for me?', 'No. Reviews have to come from real clients.'],
			[
				'Can I ask only happy clients?',
				'Google’s rules say you should ask everyone, not only the people you expect to be kind. Gumbley follows them.'
			],
			['Which sites are covered?', 'Google Business Profile.'],
			['Will anything be posted without asking me?', 'No. Public replies always wait for you.'],
			[
				'Can Gumbley remove a bad review?',
				'Nobody can do that for you. Gumbley can help you report one that breaks Google’s rules.'
			]
		],
		closeTitle: 'What are people saying about you?',
		closeText: 'Connect your listing and Gumbley will read it to you.'
	},
	{
		id: 'daily-brief',
		name: 'Daily brief',
		icon: 'sun',
		card: 'One message each morning: what’s on, what changed and what’s ready.',
		h1: 'Know your day before the kettle boils',
		sub: 'One short message each morning, with the day’s plan and the drafts that are ready.',
		chat: [
			'+ calendar-days|Checked your calendar',
			'+ mail|Read 14 new emails',
			'Morning. Three visits today, and the first is Jo Hart at 9:00.',
			'Owen wants to move. I’ve drafted two replies and one invoice.',
			'> Show me the invoice'
		],
		whatTitle: 'What’s in the brief',
		what: 'Gumbley looks across the apps you’ve connected and sends one message at the time you choose. It covers the day’s bookings, what changed overnight, money in and out, and anything waiting for your OK.',
		exTitle: 'Two minutes, and you’re caught up',
		exText: 'Answer from the same chat. The work starts while you find your keys.',
		ex: [
			'Two replies are ready: Dina’s quote and Owen’s new time.',
			'> Send both',
			'Sent. Rain is forecast at 2:00, and the Cole job is outside. Shall I ask to start earlier?',
			'> Yes, 12:30'
		],
		steps: [
			['Connect what you use', 'Calendar and email are enough to start.'],
			['Choose a time', 'Early, late, or weekdays only.'],
			['Reply to it', 'The brief is a conversation, not a report.']
		],
		blocks: [
			[
				'The day, in order',
				'Who, where and when, with the drive in between.',
				['google', 'acuity'],
				[['sun', '9:00, Jo Hart', '20 minutes from home']]
			],
			[
				'What changed overnight',
				'Cancellations, new work and anyone who’s upset.',
				['outlook', 'slack'],
				[
					['repeat', 'Owen moved to Thursday', 'Your 11:30 is free'],
					['inbox', 'New lead: Dina Cole', 'Reply drafted']
				]
			],
			[
				'Money, in one line',
				'What arrived and what’s late.',
				['quickbooks', 'bank-accounts'],
				[['wallet', '$900 in, one invoice late', 'Reminder drafted']]
			],
			[
				'What needs you',
				'Decisions come last, so they’re easy to answer.',
				['google'],
				[['hand', '3 things waiting', 'Two replies and an invoice']]
			]
		],
		more: ['email', 'scheduling', 'jobs'],
		faq: [
			['When does it arrive?', 'Whenever you choose. You can have a second one in the evening.'],
			[
				'Can I change what’s in it?',
				'Yes. Ask to leave something out or add something, in your own words.'
			],
			['What if nothing happened?', 'Then it’s one line long.'],
			[
				'Does it need lots of apps?',
				'No. A calendar is enough, and it gets better as you add more.'
			],
			['Does it use credits?', 'Yes, a few each day. You can see how many on your billing page.']
		],
		closeTitle: 'What would tomorrow’s say?',
		closeText: 'Connect your calendar tonight and find out.'
	},
	{
		id: 'jobs',
		name: 'Jobs',
		icon: 'repeat',
		card: 'Ask for something once and it keeps getting done, on the day you picked.',
		h1: 'Ask once. Gumbley keeps at it',
		sub: 'Turn any request into a job that runs every day, every week, or each time something happens.',
		chat: [
			'> Every Monday, tell me who hasn’t paid',
			{ job: 'Unpaid invoices', when: 'Mondays at 8:00' },
			'Set. Shall I draft the reminders as well?',
			'> Yes, for anything over a week late'
		],
		whatTitle: 'What a job is',
		what: 'A job is a request with a schedule or a trigger. “Every Friday” is a schedule. “When someone fills in the form” is a trigger. Gumbley runs it, tells you what turned up and stops for your OK where it counts.',
		exTitle: 'Set up in one sentence',
		exText: 'There’s no builder and no flowchart. If something isn’t clear, Gumbley asks.',
		ex: [
			'> When a client cancels, find someone who wanted that slot',
			{ job: 'Fill cancelled slots', when: 'When a booking is cancelled' },
			'I’ll look at who asked for something sooner, and draft the text. You approve it.',
			'> Perfect'
		],
		steps: [
			['Say what and when', '“Every Friday”, “each morning” or “when a new lead comes in”.'],
			['Check the first one', 'Gumbley shows you what would happen before it’s switched on.'],
			['Let it run', 'Pause, change or stop it with a text.']
		],
		blocks: [
			[
				'On a schedule',
				'Daily, weekly or on the first of the month.',
				['quickbooks'],
				[['repeat', 'Unpaid invoices', 'Mondays at 8:00']]
			],
			[
				'When something happens',
				'A form, a cancellation, a payment or a new review.',
				['tally', 'calendly'],
				[
					['zap', 'New form entry', 'Draft a reply'],
					['zap', 'Booking cancelled', 'Offer the slot']
				]
			],
			[
				'Across your apps',
				'One job can read the calendar, check the books and write the email.',
				['google', 'freshbooks'],
				[['workflow', 'Job finished', 'Draft the invoice and ask for a review']]
			],
			[
				'With a record',
				'See when it last ran and what it did.',
				['notion'],
				[['clipboard-list', 'Ran today at 8:00', '2 reminders drafted, 1 skipped']]
			]
		],
		more: ['daily-brief', 'invoices-and-payments', 'approvals'],
		faq: [
			['Do I have to build anything?', 'No. You describe it in a message.'],
			['Can a job send things by itself?', 'It drafts them. You approve what goes to a client.'],
			[
				'What if a job goes wrong?',
				'Gumbley tells you what failed and why, and doesn’t try the same thing over and over.'
			],
			[
				'How many can I have?',
				'As many as you like. Each run uses credits, so your plan sets the real limit.'
			],
			['Can I see them all?', 'Ask “what jobs are running?” and you’ll get the list.']
		],
		closeTitle: 'What do you do every single week?',
		closeText: 'Say it once.'
	},
	{
		id: 'approvals',
		name: 'Approvals',
		icon: 'hand',
		card: 'Everything Gumbley prepares waits for your yes, an edit or a no.',
		h1: 'Gumbley gets it ready. You press the button',
		sub: 'Messages, bookings and invoices wait for you, with everything you need to decide.',
		chat: [
			'Ready for you: a reply to Dina.',
			{
				to: 'Dina Cole',
				via: 'Gmail',
				text: 'Hi Dina, Saturday at 9:00 is yours. The price is $240 for three rooms.'
			},
			'> Make it $220, she’s a regular',
			'Changed to $220. Send it?'
		],
		whatTitle: 'What counts as an approval',
		what: 'Anything a client would see, anything that costs money and anything that can’t be undone stops and waits. You see the exact words or the exact amount. A yes sends it, an edit changes it, and a no throws it away.',
		exTitle: 'You can always change your mind',
		exText: 'Edit it in plain words. Gumbley rewrites it and shows you again.',
		ex: [
			{
				to: 'Jo Hart',
				via: 'Outlook',
				text: 'Hi Jo, thank you for the deposit. We’ll start on the 12th at 8:00.'
			},
			'> Say 8:30, and ask about parking',
			{
				to: 'Jo Hart',
				via: 'Outlook',
				text: 'Hi Jo, thank you for the deposit. We’ll start on the 12th at 8:30. Is there somewhere for the van to park?'
			},
			'> Send'
		],
		steps: [
			['Gumbley prepares it', 'The draft, the booking or the invoice, complete.'],
			['You read it', 'With who it’s for and which account it goes out from.'],
			['Yes, no or change it', 'From wherever you’re chatting.']
		],
		blocks: [
			[
				'Messages to clients',
				'You see the words, the person and the account.',
				['google', 'quo'],
				[['mail', 'Reply to Dina', 'From your Gmail']]
			],
			[
				'Bookings and changes',
				'You see what moves and who will be told.',
				['google', 'calendly'],
				[['calendar-days', 'Hale, to Thursday 1:00', 'Owen will get a text']]
			],
			[
				'Money',
				'Invoices, reminders and purchases, with the total.',
				['quickbooks', 'link'],
				[
					['receipt', 'Invoice, $675', 'Due in 14 days'],
					['credit-card', 'Gloves, $31.80', 'You approve this in Link']
				]
			],
			[
				'Deleting anything',
				'Gumbley asks first, and tells you if it can’t be undone.',
				['google-drive'],
				[['circle-help', 'Delete 3 old drafts?', 'They can be restored for 30 days']]
			]
		],
		more: ['email', 'invoices-and-payments', 'jobs'],
		faq: [
			[
				'Can I switch approvals off?',
				'Not for messages to clients, payments or deletions. Those always ask.'
			],
			[
				'What doesn’t need approval?',
				'Reading, searching, sorting and drafting. Nobody else sees those.'
			],
			[
				'What if I don’t answer?',
				'It waits. You may get one reminder, and nothing is sent in the meantime.'
			],
			['Can someone on my team approve?', 'In a group chat, you choose who can say yes.'],
			['Can I see what I approved?', 'Yes. Ask for the list, by day or by client.']
		],
		closeTitle: 'The last word is always yours',
		closeText: 'See how it feels with one draft.'
	}
];

/* ── Use cases ── */
export const useCases = [
	{
		id: 'lead-follow-up',
		name: 'Following up a new lead',
		icon: 'inbox',
		card: 'Reply while they’re still looking, then follow up until they answer.',
		h1: 'Answer the new lead before lunch',
		sub: 'Gumbley spots the inquiry, checks your dates and has a reply ready while you’re on a job.',
		chat: [
			'+ inbox|New inquiry from your website',
			'Dina Cole, three rooms, wants Saturday. You’re free at 9:00.',
			{
				to: 'Dina Cole',
				via: 'Gmail',
				text: 'Hi Dina, thanks for getting in touch. Saturday at 9:00 is open, and three rooms would be $240. Shall I book you in?'
			},
			'> Yes, send'
		],
		whatTitle: 'What lead follow-up means',
		what: 'It’s the first reply to someone who asked about your work, and the one or two nudges after it. Most people contact more than one business, so a quick, specific answer does a lot of the selling.',
		alone: [
			['9:10', 'An inquiry lands. You’re up a ladder.'],
			['12:30', 'You see it at lunch and mean to answer.'],
			['6:45', 'You look up the price and write back.'],
			['Next day', 'They’ve booked somebody else.']
		],
		with: [
			['9:10', 'An inquiry lands. Gumbley reads it.'],
			['9:11', 'Your calendar and prices are checked.'],
			['9:12', 'A draft is on your phone.'],
			['9:20', 'You say yes, still on the ladder.']
		],
		exTitle: 'And if they go quiet',
		exText: 'Gumbley keeps count of the days and drafts one friendly nudge. Not five.',
		ex: [
			'Dina hasn’t answered in three days. Saturday is still open.',
			{
				to: 'Dina Cole',
				via: 'Gmail',
				text: 'Hi Dina, I’m still holding Saturday at 9:00 for you. Would you like it, or shall I let it go?'
			},
			'> Send. If she doesn’t reply, leave it',
			'Sent. I’ll close it on Friday if there’s no answer.'
		],
		steps: [
			[
				'Connect where leads arrive',
				'Your email, your website form, Instagram or your business number.'
			],
			['Share the basics', 'Prices, area, days you work. A price list in Drive is fine.'],
			['Approve the first reply', 'Gumbley learns from every change you make.']
		],
		templates: [
			[
				'First reply',
				'Hi [name], thanks for asking about [job]. We’re free on [date] and it would be about [price]. Would you like me to hold it for you?'
			],
			[
				'Three days later',
				'Hi [name], I’m still holding [date] for you. Do you want to go ahead, or shall I free it up?'
			],
			[
				'Closing the loop',
				'Hi [name], I’ll let [date] go for now. If you need us later, reply here and we’ll find another time.'
			]
		],
		looks: [
			['google', 'New emails and your free times'],
			['wix', 'Website forms and bookings'],
			['instagram', 'Comments and messages about work'],
			['zoho-crm', 'Whether you’ve met them before']
		],
		faq: [
			[
				'How fast should I reply to a lead?',
				'As soon as you can give a useful answer. An hour is good, and the same day is the least most people expect.'
			],
			[
				'How many follow-ups are too many?',
				'Two after the first reply is plenty. After that, close it politely.'
			],
			[
				'Can Gumbley reply at night?',
				'The draft is ready at any hour. It goes out when you approve it, or first thing in the morning if you’d rather wait.'
			],
			[
				'What if I don’t want the job?',
				'Say so. Gumbley will draft a kind no, and suggest someone else if you share a name.'
			]
		],
		closeTitle: 'Who asked about your work today?',
		closeText: 'Let Gumbley write the first reply.'
	},
	{
		id: 'proposal-follow-up',
		name: 'Following up a proposal',
		icon: 'file-check',
		card: 'Ask about the quote you sent, before it goes cold.',
		h1: 'Don’t let a good quote go cold',
		sub: 'Gumbley remembers every proposal you’ve sent and tells you when it’s time to ask.',
		chat: [
			'+ file-check|Checked open proposals',
			'You sent the Hales a proposal a week ago. They’ve opened it twice.',
			{
				to: 'Owen Hale',
				via: 'HoneyBook',
				text: 'Hi Owen, did you get a chance to look at the proposal? I’m happy to go through it or change anything.'
			},
			'> Send it'
		],
		whatTitle: 'What proposal follow-up means',
		what: 'It’s the message you send after a quote or contract goes out and before the answer comes back. The hard part is remembering, and knowing how long to leave it. Gumbley does both.',
		alone: [
			['Monday', 'You send the proposal and feel good about it.'],
			['Friday', 'Nothing yet. You don’t want to seem pushy.'],
			['Two weeks', 'You remember it in the shower.'],
			['A month', 'It’s too awkward to ask.']
		],
		with: [
			['Monday', 'The proposal goes out. Gumbley makes a note.'],
			['Thursday', 'A short check-in is drafted.'],
			['Next Tuesday', 'Gumbley suggests a call, with two times.'],
			['Day 14', 'You get a yes, a no, or a clean ending.']
		],
		exTitle: 'When they say it’s too much',
		exText: 'Gumbley brings you the reply and a few ways to answer. You choose the number.',
		ex: [
			'The Hales love it, but it’s $600 over their budget.',
			'You could drop the second visit, or split the payments.',
			'> Drop the second visit',
			{
				to: 'Owen Hale',
				via: 'HoneyBook',
				text: 'Hi Owen, we can bring it down by $600 if we leave out the second visit. Everything else stays the same. Shall I send the new version?'
			}
		],
		steps: [
			['Connect your proposals', 'HoneyBook, Bonsai, or the folder where you keep them.'],
			['Choose the rhythm', 'Three days, then a week, then a last note. Or your own.'],
			['Approve each nudge', 'And say when to drop it.']
		],
		templates: [
			[
				'After three days',
				'Hi [name], did the proposal come through all right? I’m happy to answer anything or change a detail.'
			],
			['After a week', 'Hi [name], would a quick call help? I’m free [time] or [time].'],
			[
				'The last one',
				'Hi [name], I’ll close this proposal on [date] so I can open up the time. If you’d like to go ahead, say so and it’s yours.'
			]
		],
		looks: [
			['honeybook', 'Which proposals are still open'],
			['google', 'Whether they’ve written back'],
			['google-drive', 'The version you sent'],
			['calendly', 'Times to offer for a call']
		],
		faq: [
			[
				'How long should I wait after sending a quote?',
				'Two or three working days is about right for most jobs. Longer for large ones.'
			],
			['Does following up annoy people?', 'Not if it’s short, useful and easy to say no to.'],
			['Can Gumbley see if they opened it?', 'If your proposal tool records it, yes.'],
			['Can Gumbley change the price?', 'No. You get options, and you decide.']
		],
		closeTitle: 'Which quote is still out there?',
		closeText: 'Gumbley will find it and draft the nudge.'
	},
	{
		id: 'missed-call-text-back',
		name: 'Texting back a missed call',
		icon: 'phone',
		card: 'When you can’t pick up, a text is ready before they try the next number.',
		h1: 'Missed the call? Text back in a minute',
		sub: 'Gumbley sees the missed call, listens to the voicemail and drafts the text.',
		chat: [
			'+ phone|Missed call, 2:14',
			'It was Dina Cole. Her voicemail asks if you do Saturdays.',
			{
				to: 'Dina Cole',
				via: 'Quo',
				text: 'Hi Dina, sorry I missed you, I’m with a client. Yes, we do Saturdays. Is it three rooms again?'
			},
			'> Send'
		],
		whatTitle: 'What a missed-call text is',
		what: 'It’s a short text to someone who called while you were busy. It tells them they’ve reached the right place and starts the conversation, so they don’t have to try somebody else.',
		alone: [
			['2:14', 'The phone rings. Your hands are full.'],
			['2:15', 'They leave a voicemail, or they don’t.'],
			['5:30', 'You see the missed call and call back.'],
			['5:31', 'Now it’s their voicemail.']
		],
		with: [
			['2:14', 'The phone rings. Your hands are full.'],
			['2:15', 'Gumbley reads the voicemail.'],
			['2:16', 'A text is ready for you.'],
			['2:17', 'One tap, and they know you’ll be in touch.']
		],
		exTitle: 'From missed call to booked job',
		exText: 'The answer comes back to Gumbley, who carries on.',
		ex: [
			'Dina says yes, three rooms, any time on Saturday.',
			'You’re free at 9:00. Same price as last time, $240.',
			'> Book it',
			{
				to: 'Dina Cole',
				via: 'Quo',
				text: 'You’re booked for Saturday at 9:00, three rooms, $240. I’ll text you when we’re on the way.'
			}
		],
		steps: [
			['Connect your business number', 'Gumbley works with Quo for calls and texts.'],
			['Say when you’re busy', 'Or let your calendar say it for you.'],
			['Approve the text', 'It goes out from the number they called.']
		],
		templates: [
			[
				'With a client',
				'Hi, it’s [your name] at [business]. Sorry I missed you, I’m with a client. What can I help with?'
			],
			[
				'After hours',
				'Hi, thanks for calling [business]. We’re closed now and open at [time]. Tell me what you need and I’ll have an answer first thing.'
			],
			[
				'When you know them',
				'Hi [name], sorry I missed your call. Is it about [job]? I can call at [time], or text me here.'
			]
		],
		looks: [
			['quo', 'Missed calls, voicemails and texts'],
			['google-contacts', 'Whether you know the number'],
			['google', 'When you’re free to call back'],
			['google-sheets', 'What the job would cost']
		],
		faq: [
			['Does Gumbley answer the phone?', 'No, only the text after a missed call.'],
			[
				'Does it work with my mobile number?',
				'It needs a business number in Quo. Your personal number stays private.'
			],
			[
				'Is texting people back allowed?',
				'Replying to someone who called you is normal. Rules on marketing texts are stricter and depend on where you are, so check yours.'
			],
			[
				'What about spam calls?',
				'If there’s no voicemail and the number looks wrong, Gumbley leaves it and tells you.'
			]
		],
		closeTitle: 'Who called while you were busy?',
		closeText: 'Gumbley will have the text ready.'
	},
	{
		id: 'payment-reminders',
		name: 'Payment reminders',
		icon: 'wallet',
		card: 'A polite note before it’s due, on the day, and after.',
		h1: 'Reminders you don’t have to dread',
		sub: 'Gumbley keeps track of the dates and writes the note. You stay on good terms.',
		chat: [
			'+ receipt|Checked open invoices',
			{
				rows: [
					['Birchwood', '$1,180, 16 days late', 'Drafted', 'done'],
					['Delmar', '$420, 3 days late', 'Wait till Friday', 'wait'],
					['Cole', '$675, due Monday', 'Drafted', 'done']
				]
			},
			'Shall I send the two that are ready?',
			'> Yes'
		],
		whatTitle: 'What a payment reminder is',
		what: 'It’s a short message about an invoice, sent before it’s due, on the day, or once it’s late. A good one has the amount, the date, the link and a way to say something’s wrong.',
		alone: [
			['Due date', 'It passes, and you’re busy.'],
			['Day 7', 'You notice, and decide to wait.'],
			['Day 20', 'You write it three times.'],
			['Day 21', 'You send it and worry all evening.']
		],
		with: [
			['3 days before', 'A friendly heads-up.'],
			['Due date', 'The link, one more time.'],
			['Day 7', 'A clearer note, for your OK.'],
			['Day 14', 'Gumbley suggests you call, and gives you the facts.']
		],
		exTitle: 'When the client has a problem',
		exText: 'Late invoices often come with a reason. Gumbley finds it and brings it to you.',
		ex: [
			'Birchwood replied. They say two hours on the invoice are wrong.',
			'Your job log says 12 hours. The invoice says 14.',
			'> They’re right. Fix it',
			{
				to: 'Birchwood Studio',
				via: 'QuickBooks',
				text: 'Hi Marta, you’re right, and I’m sorry. Here’s the corrected invoice for 12 hours. Thank you for checking.'
			}
		],
		steps: [
			['Connect your invoices', 'QuickBooks, FreshBooks, Kick, HoneyBook or Bonsai.'],
			['Set the pattern', 'Before, on the day, a week after. Change it for any client.'],
			['Approve what goes out', 'One by one, or the whole list together.']
		],
		templates: [
			[
				'Before it’s due',
				'Hi [name], invoice [number] for [amount] is due on [date]. Here’s the link: [link]. Thank you.'
			],
			[
				'A few days late',
				'Hi [name], invoice [number] was due on [date]. Could you take a look? If something’s wrong with it, tell me and I’ll fix it.'
			],
			[
				'Two weeks late',
				'Hi [name], invoice [number] for [amount] is now [days] days late. Can you tell me when to expect it? I’m happy to talk if that’s easier.'
			]
		],
		looks: [
			['quickbooks', 'What’s billed and what’s late'],
			['bank-accounts', 'Whether the money has arrived'],
			['google', 'What the client has said about it'],
			['google-sheets', 'The hours in your job log']
		],
		faq: [
			[
				'When should I send the first one?',
				'A few days before it’s due. It helps people who meant to pay and forgot.'
			],
			[
				'How do I stay polite?',
				'Give the facts, make paying easy and leave room for a mistake. Gumbley drafts them that way.'
			],
			['Can I leave out one client?', 'Yes. Say who, and for how long.'],
			[
				'Does Gumbley charge late fees?',
				'No. If your terms include one, the note can mention it, and you decide.'
			]
		],
		closeTitle: 'What’s still outstanding?',
		closeText: 'Ask, and Gumbley drafts the note.'
	}
];

/* ── Messaging ── */
export const channels = [
	{
		id: 'imessage',
		name: 'iMessage and SMS',
		icon: 'smartphone',
		card: 'A contact in your phone, like anyone else you text.',
		h1: 'Gumbley in your messages',
		sub: 'Save the number and send a text. There’s no app to open and nothing to learn.',
		chat: [
			'> What’s first tomorrow?',
			'Jo Hart at 9:00, Maple Street. She asked if you could bring samples.',
			'> Remind me at 7',
			'Will do. Good night.'
		],
		does: [
			[
				'Ask from anywhere',
				'The van, the checkout line, the school gate.',
				'“When’s my next gap?”'
			],
			[
				'Send a photo',
				'A receipt, a business card, a broken tap.',
				'“Add this receipt to the Cole job”'
			],
			['Approve with one word', 'Gumbley sends the draft. You say yes.', '“Yes, send it”']
		],
		good: [
			'Works on any phone, by iMessage or SMS',
			'Photos and voice notes are fine',
			'Group chats from Starter up'
		],
		faq: [
			['Do I need an iPhone?', 'No. It’s iMessage on an iPhone and SMS on everything else.'],
			[
				'Will my clients see Gumbley’s number?',
				'No. Messages to clients go out from your own accounts.'
			],
			['Can I send a voice note?', 'Yes. Gumbley turns it into text first.'],
			['Does my phone company charge me?', 'SMS is charged at your usual rate. iMessage uses data.']
		],
		closeTitle: 'Text Gumbley something small'
	},
	{
		id: 'whatsapp',
		name: 'WhatsApp',
		icon: 'message-circle',
		card: 'The same Gumbley, in the app your clients and crew already use.',
		h1: 'Gumbley on WhatsApp',
		sub: 'Message Gumbley in WhatsApp, forward anything and get the answer in the same chat.',
		chat: [
			'> Forwarded: “Can you do the 12th instead?”',
			'You’re free on the 12th after 1:00. Reply with that?',
			'> Yes, and move the booking',
			'Moved. The reply is drafted for you.'
		],
		does: [
			[
				'Forward and forget',
				'Send a client’s message and Gumbley works out what they need.',
				'“Sort this one out”'
			],
			[
				'Talk it through',
				'Voice notes are fine, even long ones.',
				'“Here’s what happened on site…”'
			],
			['Send the paperwork', 'PDFs and photos go to the right folder.', '“File this under Hart”']
		],
		good: [
			'Works in the WhatsApp you already have',
			'Voice notes, photos and PDFs',
			'Good for crews in more than one country'
		],
		faq: [
			['Is it a separate app?', 'No. Gumbley is a chat inside WhatsApp.'],
			['Can Gumbley read my other chats?', 'No, only what you send or forward.'],
			[
				'Can Gumbley message my clients on WhatsApp?',
				'Gumbley drafts the message and you send it from your own account.'
			],
			['Can I use it with my team?', 'Yes, in a group chat on Starter and up.']
		],
		closeTitle: 'Forward the next one'
	},
	{
		id: 'slack',
		name: 'Slack',
		icon: 'message-square-text',
		card: 'Mention Gumbley in a channel and the answer comes back in the thread.',
		h1: 'Gumbley in your team’s Slack',
		sub: 'Send a direct message, or mention Gumbley where the conversation is already happening.',
		chat: [
			'> @Gumbley are we free to start Birch Lane on the 9th?',
			'Yes. Theo and Marta are both on, and the tiles arrive on the 8th.',
			'> Book it and tell the client',
			'It’s on the calendar. The client email is waiting for Lena’s OK.'
		],
		does: [
			[
				'Answer in the thread',
				'Everyone sees the same answer, with the source.',
				'“@Gumbley what did we quote?”'
			],
			['Sum up a channel', 'For anyone who was off yesterday.', '“What did I miss?”'],
			['Ask the right person', 'The approval goes to whoever can say yes.', '“Get Lena to OK this”']
		],
		good: [
			'Direct messages, channels and threads',
			'You choose which channels to share',
			'You choose who can approve'
		],
		faq: [
			['Who can add Gumbley?', 'Someone who’s allowed to add apps to your Slack workspace.'],
			['Does Gumbley read every channel?', 'Only the ones you’ve added Gumbley to.'],
			['Can anyone approve a message?', 'Only the people you name.'],
			[
				'Is this the same as connecting Slack?',
				'It’s the other half. This page is about talking to Gumbley in Slack. Connecting Slack is for reading channels and posting on your behalf.'
			]
		],
		closeTitle: 'Give your team an extra pair of hands'
	}
];

/* ── Compare ── Rows are [what, Gumbley, the other option]. */
export const compares = [
	{
		id: 'ai-chatbots',
		name: 'AI chatbots',
		icon: 'bot',
		card: 'A chatbot answers questions. Gumbley also knows your calendar, and can act on it.',
		h1: 'Gumbley or a general AI chatbot?',
		short:
			'Use a chatbot when you want to think, write or learn. Use Gumbley when something has to happen in your own apps, such as a reply, a booking or a reminder. Your plan includes the Gumbley AI chat app too, so you don’t have to pick only one.',
		them: 'AI chatbot',
		a: 'a chatbot',
		rows: [
			['Starts with', 'What’s going on in your business', 'A blank box'],
			[
				'Knows your day',
				'Yes, from the apps you connect',
				'What you paste in, plus any connectors you set up'
			],
			[
				'Does the task',
				'Drafts it in the right app, for your OK',
				'Usually gives you text to use yourself'
			],
			['Speaks first', 'Yes, with a brief or a warning', 'Mostly when you ask'],
			['Repeats a job', 'Yes, from one sentence', 'Sometimes, depending on the product'],
			['Where you use it', 'Messages, WhatsApp, Slack or a browser', 'An app or a browser'],
			['Best at', 'The daily running of a small business', 'Ideas, long answers and learning']
		],
		price:
			'Both usually have a free plan and a monthly one. The difference is what you get for it: more answers, or more finished work.',
		pickUs: [
			'Your work lives in email, a calendar and invoices',
			'You want to be told what needs doing',
			'You’d rather approve than copy and paste'
		],
		pickThem: [
			'You mostly want help with thinking or writing',
			'You don’t want to connect any accounts',
			'You need one tool for code, research and hobbies'
		],
		faq: [
			['Can I use both?', 'Yes. Every Gumbley plan opens the chat app in your browser as well.'],
			[
				'Isn’t Gumbley a chatbot too?',
				'You do chat with Gumbley. The difference is that Gumbley can see your apps and prepare the work inside them.'
			],
			[
				'Is my data used to train models?',
				'Our privacy policy explains what happens to your data. Read it before you connect an account.'
			]
		]
	},
	{
		id: 'ai-receptionists',
		name: 'AI receptionists',
		icon: 'headset',
		card: 'A receptionist picks up the phone. Gumbley looks after everything that follows.',
		h1: 'Gumbley or an AI receptionist?',
		short:
			'An AI receptionist answers calls in your place. Gumbley doesn’t pick up the phone. The calls you miss get a text back, then the booking, the reminder and the invoice are taken care of. If the phone never stops, you may want both.',
		them: 'AI receptionist',
		a: 'an AI receptionist',
		rows: [
			['Answers live calls', 'No', 'Yes'],
			['Texts back a missed call', 'Yes, once you approve', 'Often'],
			['Talks to your clients', 'Only through drafts you approve', 'Directly, in its own voice'],
			['Email and invoices', 'Yes', 'Rarely'],
			['Learns the job from', 'Your apps and your past messages', 'A script you write'],
			['Who’s in charge', 'You, message by message', 'You, through the setup'],
			['Best at', 'Work before and after the call', 'The call itself']
		],
		price:
			'Receptionists often charge by the call or by the minute, so a busy month costs more. Gumbley is a flat monthly plan with a set number of credits.',
		pickUs: [
			'You miss a few calls a day, not fifty',
			'You’d like to see what’s said to clients',
			'The admin after the call is the real problem'
		],
		pickThem: [
			'Calls come in all day',
			'People expect a voice to answer',
			'You’re happy for software to speak for you'
		],
		faq: [
			[
				'Can Gumbley answer my phone?',
				'No. Gumbley works with texts, emails and the apps you connect.'
			],
			[
				'Can I use Gumbley with a receptionist service?',
				'Yes. If it books into your calendar or sends you an email, Gumbley picks it up from there.'
			],
			['How do the texts go out?', 'Through your Quo business number, after you approve the text.']
		]
	},
	{
		id: 'virtual-assistants',
		name: 'Virtual assistants',
		icon: 'user-check',
		card: 'A person brings judgment. Gumbley brings six in the morning.',
		h1: 'Gumbley or a human virtual assistant?',
		short:
			'A good assistant can handle a delicate call, spot trouble and grow with you. Gumbley can’t replace that. Gumbley is for the small, regular work that doesn’t fill a person’s week, and for the hours when nobody’s at a desk.',
		them: 'Human assistant',
		a: 'a person',
		rows: [
			['Hours', 'Any time', 'The hours you agree'],
			['Getting started', 'Connect an app and ask', 'Hiring, access and training'],
			['Judgment', 'Asks when it isn’t clear', 'Much better'],
			['Phone calls', 'No', 'Yes'],
			['Repeated tasks', 'Doesn’t get bored', 'Can do them, at an hourly rate'],
			['Mistakes', 'Yes, so you approve what goes out', 'Yes, and they learn from them'],
			['Best at', 'Drafts, reminders and looking things up', 'People, exceptions and new problems']
		],
		price:
			'A person is paid by the hour or the month, usually far more than an app, and does things an app can’t. Compare the work, not only the price.',
		pickUs: [
			'You need an hour a day, not a person',
			'The work is mostly messages and dates',
			'You want it done at odd hours'
		],
		pickThem: [
			'Clients need a human voice',
			'The work changes every week',
			'You want someone who can take over from you'
		],
		faq: [
			[
				'Can my assistant use Gumbley?',
				'Yes. Add them to a group chat on Starter or up, and choose what they can approve.'
			],
			[
				'Will Gumbley replace my assistant?',
				'Gumbley takes the repetitive part. Most of what a good assistant does isn’t that.'
			],
			[
				'What if something’s wrong?',
				'You see it before it’s sent. Correct it once and Gumbley remembers.'
			]
		]
	},
	{
		id: 'automation-tools',
		name: 'Automation tools',
		icon: 'workflow',
		card: 'Automations follow the rule you built. Gumbley follows what you meant.',
		h1: 'Gumbley or an automation tool?',
		short:
			'Automation tools are great when the same thing has to happen the same way every time. Gumbley is better when the wording, the person or the decision changes. Setting it up takes a sentence, not a flowchart.',
		them: 'Automation tool',
		a: 'an automation tool',
		rows: [
			['Setup', 'Say what you want', 'Build each step'],
			['When something’s odd', 'Stops and asks', 'Runs anyway, or fails'],
			['Writing', 'Fresh for each person', 'A template with blanks'],
			['Volume', 'Dozens a day', 'Thousands a day'],
			['The same result every time', 'Close, not identical', 'Yes'],
			['Your approval', 'Built in', 'You add a step for it'],
			['Best at', 'Work that needs reading', 'Work that needs moving']
		],
		price:
			'Automation tools tend to charge by the number of steps or runs. Gumbley uses credits, and a longer task uses more.',
		pickUs: [
			'Each case is a little different',
			'You don’t want to maintain a flowchart',
			'Clients read what comes out'
		],
		pickThem: [
			'You move lots of identical records',
			'It has to be exact every time',
			'Someone on your team enjoys building it'
		],
		faq: [
			[
				'Can Gumbley do “when this happens, do that”?',
				'Yes. Those are called jobs, and you set one up in a message.'
			],
			['Can I keep my automations?', 'Yes. Gumbley works beside them.'],
			[
				'Which one is more reliable?',
				'For exact, high-volume work, an automation. For anything that needs reading, Gumbley is the better fit.'
			]
		]
	},
	{
		id: 'crm-software',
		name: 'CRM software',
		icon: 'contact',
		card: 'A CRM stores the record. Gumbley does the work the record is about.',
		h1: 'Gumbley or a CRM?',
		short:
			'They do different jobs. A CRM is the place your client records live. Gumbley reads those records, keeps them current and does the follow-up. If you don’t have a CRM, your contacts and your inbox are enough to start.',
		them: 'CRM software',
		a: 'a CRM',
		rows: [
			['Main job', 'Getting the follow-up done', 'Keeping the record'],
			['Data entry', 'Done from what you say', 'You do it'],
			['Pipeline and reports', 'Answers questions about them', 'Full boards and charts'],
			['Contracts and forms', 'Works with the ones you have', 'Often built in'],
			['Email and calendar', 'Reads and drafts', 'Logs and syncs'],
			['Learning curve', 'Send a text', 'A few evenings'],
			['Best at', 'One busy owner', 'A sales team sharing a process']
		],
		price: 'CRMs often charge for each user. Gumbley has one price per plan.',
		pickUs: [
			'You have a CRM and nobody updates it',
			'You don’t want one, but leads slip through',
			'You’d like to ask, not click'
		],
		pickThem: [
			'Several people sell together',
			'You need detailed reports',
			'You want contracts and payments in one place'
		],
		faq: [
			[
				'Which CRMs does Gumbley work with?',
				'HoneyBook, Bonsai, Fireberry and Zoho CRM. Google Contacts and Airtable work too.'
			],
			['Do I need a CRM to use Gumbley?', 'No. An inbox and a calendar are enough.'],
			[
				'Can Gumbley move me off my CRM?',
				'Gumbley can read and copy records, but isn’t a migration tool.'
			]
		]
	},
	{
		id: 'personal-assistant-apps',
		name: 'Personal assistant apps',
		icon: 'sparkles',
		card: 'Those look after your life. Gumbley looks after your business.',
		h1: 'Gumbley or a personal assistant app?',
		short:
			'Personal assistant apps are made for your own errands, travel and reminders. Gumbley is made for work that has clients in it, which means quotes, invoices and things you can’t send without checking.',
		them: 'Personal assistant app',
		a: 'a personal assistant app',
		rows: [
			['Made for', 'A small business', 'One person’s life'],
			['Clients and leads', 'Yes', 'Not usually'],
			['Invoices and payments', 'Reads the books, drafts reminders', 'Not usually'],
			['Errands and travel', 'The basics', 'Often the main point'],
			['Works with your team', 'Group chats from Starter', 'Usually just you'],
			['Approvals', 'Always, for anything a client sees', 'It depends on the app'],
			['Best at', 'Keeping clients looked after', 'Keeping you organized']
		],
		price:
			'Many are free or bundled with a phone or an AI plan. Gumbley has a free plan too, so you can try both on the same week.',
		pickUs: [
			'You have clients to answer',
			'Your work runs on bookings and invoices',
			'Someone else sometimes needs to approve'
		],
		pickThem: [
			'You want help with home and travel',
			'You work for someone else',
			'You already pay for one and like it'
		],
		faq: [
			[
				'Can Gumbley help with personal things?',
				'A bit. The dentist can go in your calendar. Work is what Gumbley does best.'
			],
			['Can I keep work and home apart?', 'Yes. Connect only your work accounts.'],
			[
				'Does Gumbley listen all the time?',
				'No. Gumbley sees what you send and the apps you connect.'
			]
		]
	}
];

/* ── Home ── */
export const chips = [
	['reply', 'Answer a lead'],
	['calendar-check', 'Book the visit'],
	['receipt', 'Draft an invoice'],
	['bell', 'Remind a client'],
	['star', 'Reply to a review'],
	['search', 'Find a contract'],
	['sun', 'Plan the day'],
	['truck', 'Chase a delivery'],
	['pen-line', 'Write a proposal'],
	['repeat', 'Move an appointment'],
	['clipboard-list', 'Prep for a call'],
	['camera', 'Post today’s photo'],
	['wallet', 'Check a payment'],
	['users', 'Fill Saturday’s shift'],
	['quote', 'Compare two quotes'],
	['send', 'Send the recap']
];

export const feed = [
	['google-calendar', 'Google Calendar', 'Moved Jo’s visit to Thursday and drafted a note to her.'],
	['quickbooks', 'QuickBooks', 'Found one late invoice. The reminder is ready.'],
	['slack', 'Slack', 'Told the crew about the 7:00 start.'],
	['gmail', 'Gmail', 'Drafted answers to four of 23 emails.'],
	['google-sheets', 'Google Sheets', 'Logged 6 hours at Maple Street.'],
	['google-drive', 'Google Drive', 'Filed the signed contract under Hart.']
];

export const work = [
	{
		id: 'brief',
		tab: 'Morning brief',
		art: 'plan',
		alt: 'Gumbley with a bag of groceries and a calendar',
		link: 'product/daily-brief',
		title: 'Start the day already caught up.',
		text: 'Gumbley has been through the calendar and the inbox before you’re out of bed.',
		time: 'Today, 7:00',
		chat: [
			'+ calendar-days|Checked today’s visits',
			'+ mail|Read 14 new emails',
			'Morning. Three visits, and the first is at 9:00. Owen wants to move.',
			'> Offer Owen Thursday'
		]
	},
	{
		id: 'leads',
		tab: 'New leads',
		art: 'write',
		alt: 'Gumbley writing on a large sheet with a yellow pencil',
		link: 'use-cases/lead-follow-up',
		title: 'The first good answer often wins.',
		text: 'Gumbley reads the inquiry, checks your dates and drafts a proper reply.',
		time: 'Today, 9:12',
		chat: [
			'+ inbox|New inquiry from Dina Cole',
			'+ calendar-days|Saturday 9:00 is open',
			'She wants three rooms done. I drafted a reply with the price.',
			'> Send it'
		]
	},
	{
		id: 'follow',
		tab: 'Follow-ups',
		art: 'one',
		alt: 'Gumbley waving',
		link: 'use-cases/proposal-follow-up',
		title: 'Gumbley remembers, so it isn’t awkward.',
		text: 'Anyone who’s gone quiet gets one friendly nudge at the right time.',
		time: 'Thursday, 10:00',
		chat: [
			'+ file-check|The Hale proposal is a week old',
			'They’ve opened it twice and haven’t answered. A short check-in?',
			'> Yes, keep it light',
			'Drafted. Two lines, no pressure.'
		]
	},
	{
		id: 'remind',
		tab: 'Reminders',
		art: 'approve',
		alt: 'Gumbley beside a big yellow approve button',
		link: 'product/scheduling',
		title: 'Fewer people forget to turn up.',
		text: 'Tomorrow’s clients get the time, the address and where to park.',
		time: 'Today, 4:00',
		chat: [
			'+ calendar-check|Three visits tomorrow',
			'All three reminders are ready. Jo’s has the gate code in it.',
			'> Send all three',
			'Sent, from your business number.'
		]
	},
	{
		id: 'money',
		tab: 'Invoices',
		art: 'read',
		alt: 'Gumbley reading a document through a magnifying glass',
		link: 'product/invoices-and-payments',
		title: 'The money you’ve already earned.',
		text: 'Gumbley knows what’s late and writes the note you’ve been putting off.',
		time: 'Monday, 8:00',
		chat: [
			'+ receipt|Checked open invoices',
			'Birchwood is 16 days late, $1,180. I drafted a second reminder.',
			'> Show me',
			'Here it is. Polite, with the link to pay.'
		]
	},
	{
		id: 'reviews',
		tab: 'Reviews',
		art: 'team',
		alt: 'Four Gumbleys gathered around shared papers',
		link: 'product/reviews',
		title: 'Every review gets a real answer.',
		text: 'By name, about their job, and never posted until you’ve read it.',
		time: 'Yesterday, 6:12',
		chat: [
			'+ star|New review from Jo Hart',
			'Five stars. She says Theo was wonderful with the dog.',
			'> Thank her, and tell Theo',
			'Both drafted.'
		]
	}
];

// The parade on the home page: what someone asks, Gumbley on the job, and what is ready.
export const trades = [
	{
		scene: 'shoot',
		alt: 'Gumbley pressing the shutter of a coral camera on a tripod, with prints on the floor',
		name: 'Photographers',
		ask: 'Send the Harts their gallery, and ask for a review next week.',
		app: ['gmail', 'Gmail'],
		ready: 'Two emails drafted, one for today and one for Tuesday.'
	},
	{
		scene: 'mop',
		alt: 'Gumbley mopping the floor beside a bucket full of suds',
		name: 'Cleaners',
		ask: 'Mia cancelled. Who wanted an earlier slot?',
		app: ['quo', 'Quo'],
		ready: 'Lena did. A text offering her 10:00 is ready.'
	},
	{
		scene: 'party',
		alt: 'Gumbley holding four balloons between a gift and a birthday cake',
		name: 'Event planners',
		ask: 'What’s still missing for Saturday?',
		app: ['google-sheets', 'Google Sheets'],
		ready: 'The DJ’s deposit and the final guest count.'
	},
	{
		scene: 'salon',
		alt: 'Gumbley drying the hood of a smaller Gumbley on a salon stool',
		name: 'Salons',
		ask: 'Remind tomorrow’s clients, and mention the parking.',
		app: ['acuity', 'Acuity'],
		ready: 'Nine reminders written, parking note included.'
	},
	{
		scene: 'pipe',
		alt: 'Gumbley tightening a copper pipe with a wrench, next to a red toolbox',
		name: 'Trades',
		ask: 'Log 6 hours at Maple Street and draft the invoice.',
		app: ['quickbooks', 'QuickBooks'],
		ready: 'Hours logged. The invoice is ready to check.'
	},
	{
		scene: 'venue',
		alt: 'Gumbley setting a place card on a round table under a string of lights',
		name: 'Venues',
		ask: 'Are we free on the 12th for 120 people?',
		app: ['google-calendar', 'Google Calendar'],
		ready: 'Yes, all day. A reply to the couple is drafted.'
	},
	{
		scene: 'florist',
		alt: 'Gumbley adding a tulip to a bucket full of flowers',
		name: 'Florists',
		ask: 'Order more eucalyptus before Friday.',
		app: ['gmail', 'Gmail'],
		ready: 'An order to your grower is waiting for your yes.'
	},
	{
		scene: 'teach',
		alt: 'Gumbley pointing at a sum on a chalkboard, beside a stack of books with an apple on top',
		name: 'Tutors and coaches',
		ask: 'Move all of Thursday’s sessions back an hour.',
		app: ['google-calendar', 'Google Calendar'],
		ready: 'Four sessions fit. The messages are drafted.'
	}
];

/* ── Pricing ── */
export const credits = [
	['A quick answer', 'You’re free on Saturday after 2:00.', 1],
	['A drafted reply or follow-up', 'I answered Dina with your dates and the price.', 2],
	['Reading a long document', 'I checked the 30-page contract against your quote.', 3],
	['Research across the web', 'I found 20 venues to contact, with notes on each.', 4]
];

export const months = [
	{
		plan: 'free',
		who: 'A photographer getting started',
		title: 'One person, one inbox',
		points: [
			'A brief on weekday mornings',
			'Two or three replies drafted a day',
			'A reminder before each shoot'
		],
		colour: 'royal',
		chat: [
			'Jo picked her 12 favorites. Shall I tell the lab?',
			'> Yes, and thank her',
			'Both drafts are ready.'
		]
	},
	{
		plan: 'starter',
		who: 'A cleaning business with a crew of three',
		title: 'Clients answered every day',
		points: [
			'Every inquiry gets a drafted reply',
			'The crew asks things in a group chat',
			'Late invoices checked each Monday'
		],
		colour: 'mint',
		chat: [
			'Mia cancelled her 2:00. Lena wanted something sooner.',
			'> Offer it to Lena',
			'She said yes. The crew knows.'
		]
	},
	{
		plan: 'pro',
		who: 'A wedding venue',
		title: 'Lots of people, lots of dates',
		points: [
			'Proposals followed up on a schedule',
			'Supplies bought once you approve the total',
			'Your logo on what goes out'
		],
		colour: 'navy',
		chat: [
			'Saturday is one server short. Sam is free that night.',
			'> Ask Sam',
			'Sam’s in. I updated the staff sheet.'
		]
	},
	{
		plan: 'ultra',
		who: 'An event planner with a big season ahead',
		title: 'Research and long projects',
		points: [
			'Shortlists built from across the web',
			'Long contracts read and compared',
			'An outreach list for next season'
		],
		colour: 'cyan',
		chat: [
			'I compared 14 venues for the June gala. Three fit the budget.',
			'> Which allow outside catering?',
			'Two of them. The notes are in your Drive.'
		]
	}
];
