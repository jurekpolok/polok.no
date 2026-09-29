# polok.no website: design spec

Date: 2026-09-28
Status: direction A chosen; revised after Jurek’s review (sections 8 to 21)
Process: superpowers `brainstorming` (architectural path: new project), `design-taste-frontend`, `minimalist-ui`, on top of the Polok IT Consulting design system.

## 1. Understanding

**What you asked for**

- A clean, very minimalistic website for Polok IT Consulting.
- Animated and "cool", but still minimal.
- Built on the Polok design system, using the taste and minimalist skills.
- A few suggested directions to choose from.
- Based on what you do.

**What I took from the design system (assumptions until you confirm)**

- Audience: owners of small Norwegian businesses, often not technical.
- Services: cybersecurity, IT support, Microsoft 365 / Google Workspace, strategy and advice.
- Voice: first person ("jeg"), du-form, plain language, no buzzwords, no emoji.
- Languages: Norwegian Bokmål as default, English as the second language.
- Look: paper ground, evergreen ink, brass as the only accent, IBM Plex Sans, hairlines over shadows.
- Contact: email first, no form, no calendar embed.

**Success looks like**

- A visitor understands who you are, what you do, and how to reach you within one screen.
- The motion is memorable but never in the way of reading.
- Fast, accessible (WCAG AA), works on phones, works without JavaScript.
- Easy to host anywhere and easy to edit.

## 2. Design read and dials

Reading this as: a personal consultancy site for small-business owners in Norway, with a calm Scandinavian editorial language, leaning toward native CSS + IBM Plex (Polok tokens) + restrained, scroll-told motion.

| Dial | Value | Why |
| --- | --- | --- |
| DESIGN_VARIANCE | 6 | Asymmetric split for the signature section, calm everywhere else |
| MOTION_INTENSITY | 6 | You asked for animated; the design system forbids bounce, parallax and scroll-jacking |
| VISUAL_DENSITY | 2 | Airy, one idea per screen |

No official component system fits (taste skill 2.B): this is an aesthetic, built with native CSS on the Polok tokens.

## 3. Three directions

### A. The sentence (recommended)

One sentence carries the page: "Jeg holder små bedrifter trygge og online." As you scroll through the four services, the sentence stays put and its ending changes: *trygge.* (security), *i gang.* (support), *i orden.* (Microsoft 365 / Workspace), *på rett kurs.* (strategy). The brass period from the logo ends every headline.

- Moves: headline lines rise out of a mask on load, the ending rolls to the next word as each service crosses the middle of the screen, a brass line draws through the three steps of how you work.
- Pros: explains all four services in one memorable line, motion is driven by the visitor's own scroll (no autoplay), still just type on paper.
- Cons: the most engineering of the three; the sticky layout needs care on small phones.

### B. The business card

The website as a business card. One screen: the wordmark, your name, four service words and your email. Hovering or tapping a service word swaps in one sentence about it.

- Moves: the wordmark writes itself and the brass dot lands last; one caption line cross-fades as you move between services.
- Pros: the most minimal, the fastest to load and to maintain, very elegant.
- Cons: little room to build trust or rank in search; can undersell the work.

### C. The check-up

The site does what you do: a five-question IT check ("Har alle tofaktor på e-posten?", "Har dere testet at backupen kan hentes tilbake?"). Visitors answer yes / no / not sure and get a short, plain result with the gaps listed and a button that emails you their answers.

- Moves: questions slide through one at a time, a brass progress line fills, the result settles in.
- Pros: useful on its own, shows expertise instead of claiming it, gives you context before the first reply.
- Cons: more interface than the others; the questions and advice need your professional sign-off.

**Recommendation: A.** It is the best match for "clean, animated, cool, but very minimalistic", and it is literally a description of what you do. C's check-up can be added later as its own page if you want a lead tool.

## 4. Design of A

**Sections** (four layout families, no repeats):

1. Story (hero + services): sticky sentence on the left, intro and the four services scroll on the right. On phones the sentence sticks to the top and the services scroll under it.
2. How I work: "Tre steg. Ingen overraskelser." Three steps on one drawn line: En prat, Et tilbud, Jobben.
3. About: "Hei, jeg er Jurek." Short prose, space for a real portrait.
4. Contact: "En kaffe, eller en kort e-post." Big email link and a copy button.

**Motion rules**

- Only `transform` and `opacity`. IntersectionObserver, no scroll listeners.
- Design system easing (`--ease`, `--ease-out`), no bounce. One extension: `--dur-reveal` (700 ms) for entrance reveals, which read as rushed at 360 ms.
- Every animation has a job: hierarchy on load, state change for the sentence, storytelling for the process line, feedback for copy.
- `prefers-reduced-motion`: no movement, content and state changes stay.
- Without JavaScript all content is visible and the sentence shows its full form.

**Accessibility**

- The h1 is read once in full; the rolling words are hidden from screen readers.
- Text colours pass AA: body `ink-3` 5.7:1 on paper; `ink-4` (3.3:1) only for large or non-essential text.
- Focus ring: solid 2 px `brass-deep` (3.1:1) instead of the 45 % brass glow (1.5:1), to pass WCAG 1.4.11.
- Skip link, landmarks, `lang` and `hreflang` on both pages.

**Dark mode** follows the system setting and uses the design system's own inverted pair (ink ground, `ink-paper` text, brass accent). Brass reaches 6.4:1 on ink, so it can carry text there.

**Tech**

- Static HTML, CSS and a small vanilla JS file. No framework, no build step, no dependencies.
- `public/` is the web root: `/` is Norwegian, `/en/` is English.
- IBM Plex Sans (variable) and Plex Mono self-hosted as woff2.
- Logo and mark copied exactly from the design system. Icons: a few Lucide glyphs inlined at 1.5 px.
- SEO: title, description, canonical, hreflang, Open Graph image, JSON-LD, sitemap, robots.

## 5. Deliberate deviations from the design system

| Design system says | Site does | Why |
| --- | --- | --- |
| Header hides on scroll down, returns on scroll up | Header sits in the page and scrolls away | Needs a scroll listener (taste skill ban); the page is short and the sticky sentence needs the space |
| One theme | Light + dark (auto) | Taste skill requires both; uses the system's own inverted colours |
| `--dur-slow` 360 ms for entrances | 700 ms for reveals | Mask reveals need more time to read as calm |
| Brass focus glow | Solid brass-deep ring | Contrast (WCAG 1.4.11) |
| Numbered steps (01, 02, 03) | Step names only | Taste skill bans generic step numbering |
| Sample stats, testimonial, phone, org number | Left out | They are placeholders; publishing invented facts would mislead |
| Em dashes in copy | None | Taste skill ban |

## 6. Open questions for Jurek

1. Which direction: A, B or C?
2. Confirm `jurek@polok.no`. Add a phone number if you want one.
3. Org number, and the address if you need to show it (Norwegian law may require business details on the site; please check).
4. A real portrait for the About section.
5. Revision 2 removed the specific promises (free first conversation, "som regel før lunsj", stop billing when done). Add back only what you want to commit to.
6. Where to host: any static host works with `public/` as the publish folder.

## 7. Out of scope (YAGNI)

Contact form, blog, CMS, analytics, cookie banner, the check-up tool (unless C is chosen), service subpages.

## 8. Revision 2: after Jurek's review

**Positioning.** The site promises less. It offers help where a small business lacks the time or people, not to fix everything. It says plainly that Jurek tells you when he can't do something, and when he is finding out. AI is a tool he uses, never a stand-in: he checks everything before it is sent. The coffee is gone; email is the way in.

- Sentence: "En ekstra hånd med IT-en." The ending follows the service on screen: *sikkerheten.*, *IT-støtten.*, *Microsoft 365.*, *veivalgene.* English: "An extra hand with your IT." / *security.*, *IT support.*, *Microsoft 365.*, *the next steps.*
- "Slik jobber jeg" is three principles instead of three steps: Der dere ikke rekker selv, Ærlig om det jeg ikke kan, AI, men aldri blindt.

**One screen at a time.** Every page fills the screen, and scrolling always comes to rest on a whole page (CSS `scroll-snap-type: y mandatory` with `scroll-snap-stop: always`). So you can't stop halfway between two services. The sentence and a labelled "Tjenester" row stay at the top, left-aligned. This answers "it is not clear that those are the services". A brass bar under the row marks the service on screen, and each service name links to its page. This is native browser snapping, not scroll-jacking: there are no wheel or scroll listeners, and keyboard, touch and screen readers work as usual.

**The finale.** The last screen holds still for one more step. First it shows the contact screen ("En kort e-post er nok."). One more step down and everything falls into one card:

- The contact block drops to the foot of the card.
- The summary rows fall in on top of it, lowest first: about, how I work, services, then the sentence and the wordmark.
- The card's edge forms around them.

Scrolling up takes it apart the other way. It uses only transforms and opacity, triggered by an IntersectionObserver on the last snap point.

**Fallbacks.** Without JavaScript, with reduced motion, or on screens under 600 px tall, the finale is simply the finished card. On screens under 521 px tall, such as a phone on its side, there is no snapping and no sticky head. Services on the very smallest phones (320 x 568) are slightly taller than the screen and scroll a little inside.

## 9. Revision 3: the service slider and the business card

**Screen one** opens with the sentence and then "Jeg hjelper små bedrifter med IT-oppgavene de ikke har tid eller folk til selv." right under it, before the services. There is no email button here any more; the way in is the card at the end.

**Tjenester is a vertical slider.** The first screen, header included, stays pinned for five scroll steps: the intro, then one step per service.

- The four names stand in a column with a hairline track and a brass knob.
- Each step moves the knob, the brass fill and the ending of the sentence. The service text beside the slider slides up into place.
- You can hold the knob (or anywhere on the track) and drag it. The knob follows the pointer and the page steps to the nearest service. Clicking a name does the same.
- The text is larger: names up to 38 px, the service text up to 28 px, the details up to 19 px. The sizes follow the screen height as well as the width, so short laptops and phones still fit one step on one screen.

The knob is a pointer shortcut. The names are ordinary links, and keyboard, screen reader and touch users get the same result without dragging (WCAG 2.5.7).

**The business card.** On desktop the finale is a centred card with the proportions of a business card (1.6 : 1):

- On the left: wordmark, sentence, then name and role.
- On the right: the services and the three principles.
- Across the bottom, under a hairline: "En kort e-post er nok.", the honest line and the email.

The contact block drops and shrinks into that band from where it stood as a headline. site.js measures the move, because the card is narrower than the page. The other pieces fall in on top, lowest first. Phones keep a full-screen version of the same card.

**Fallbacks.** Without JavaScript the services are simply listed under the slider names, and those names jump to them. Under 521 px tall the page scrolls normally. The finale is the finished card without JavaScript, with reduced motion, or under 600 px tall.

## 10. Revision 4: icons, one slider for the whole site

**Icons.** Every service has an icon on a soft brass tile beside its full name, and every detail line has a small icon. The icons are Lucide, 1.5 px strokes. The principles and the about text get an icon too. In dark mode the tile is a brass tint with a brass icon.

**One slider.** The slider now runs through the whole site: Tjenester (four services), then Slik jobber jeg, Om meg and Kontakt. The separate full-page sections are gone; each is a step of the slider instead. From step 5 the sentence goes back to "En ekstra hånd med IT-en."

**The card, in the same screen.** One step after Kontakt, the business card forms right there:

- The sentence, the slider and the header lift away.
- The contact text slides from beside the slider into the foot of the card.
- The rest falls in on top, lowest first.

Scrolling up takes it apart again. PageUp, PageDown, Home and End all land on whole steps.

**Phones.** The part on show sits under the sentence, and the slider rests at the bottom, under the thumb. Every name is at least 24 px tall. Phones under 641 px tall, and any screen under 521 px, get a plain scrolling page instead. Without JavaScript the page is plain too: the slider names become a table of contents, followed by every part.

**Accessibility.** All parts stay in the page for screen readers. Tabbing into a part that isn't on show (the email link, say) moves the slider to it. axe reports nothing in any state, and Lighthouse gives 100 in all four categories on both languages.

**About, with a portrait.** Om meg uses the same type sizes as the services: title, lead and an icon list of example jobs (a migration, a security review, an upgrade, taken from the approved text). The portrait sits on the right, beside the text, and rises into view from its faded foot when About comes on screen. On phones it sits beside the heading, and the examples run on underneath. Until the real photo is added, a brass silhouette stands in for it.

## 11. Revision 5: Kontakt is the card

Kontakt now goes straight to the business card, whether you get there by scrolling, dragging, clicking "Kontakt" or pressing End. The separate contact screen is gone, and the email and copy button live in the card.

On desktop the card's bottom right corner holds the portrait, with the name and title under it. On phones the portrait sits at the top right, beside the sentence. Once the card has formed, the portrait rises into place the same way it does in About.

The portrait is `jurek.webp`, cut from Jurek's `jurek-bg.png`. A short fade mask keeps its white-faded foot clean on the dark theme. Without the pinned screen, the card is simply the last part of the page.

## 12. Revision 6: a landing screen, a sidebar, own sections and a real card

**The landing** is only the sentence, the lead and one big button, "Se tjenestene". It stands a little above the middle of the screen. The button, or the first scroll, goes on to the services.

**The sidebar.** From the first service, the slider sits at the screen's left edge, under the brand, centred on the height. It is click only: every name is a link, and the knob and brass fill show where you are. The menu in the header hands over to it. A jump is instant, because the parts animate the change themselves. On phones the same names form a bar along the foot of the screen, in two groups.

**Services.** The sentence and the service under it sit a little above the middle of the screen, measured for the tallest service, so the sentence holds still from one service to the next.

**Slik jobber jeg** is its own section: a title and three cells. The first cell is twice the height and in brass, with its icon standing alone; the other two carry an icon tile. On phones the cells stack.

**Om meg** is its own section too: the greeting and the lead on the left, level with the face, the example jobs as tags, and the portrait rising from the foot of the screen on the right.

**The card** is a business card: ID-1 proportions (85.6 x 54 mm), printed on ink in both themes. The wordmark and the line "En ekstra hånd med IT-en." at the top left; name, role, a hairline and the email with its copy button at the bottom left; the portrait on the right half, bleeding off the edge and fading into the card. "En kort e-post er nok." and the honest line stand above it. The card is put down (it comes up from a little lower, slightly turned) and then the portrait rises on it. On phones it stands upright.

**The portrait** is the new green monochrome photo, `jurek-bg.webp`, cut to `jurek.webp`. A longer fade at its foot keeps the charcoal edge clean on paper as well as on ink.

## 13. Revision 7: copy, a level portrait, cards that lean, and a card that sums it all up

**Copy.** Google Workspace is gone from the site: the service is now just Microsoft 365, and the descriptions and structured data say "Sikkerhet, IT-støtte, Microsoft 365 og rådgivning". Advice no longer lists the IT budget. The scam-training line under security reads "Oppdatert phishing- og sikkerhetsopplæring". In How I work, the second principle is "Ærlig om hva jeg kan og ikke kan": happy to learn, and when something is outside what Jurek knows, he says so at once or says he will learn it properly first. The third says he uses AI actively as a tool and checks everything himself.

**About.** The portrait and the words share one line through the middle of the screen, the face level with the greeting, instead of the portrait standing at the foot of the screen.

**Cards that lean.** The three cells in How I work and the business card lean towards a mouse pointer, the side under it dipping away, with a soft shine where the pointer is (8 degrees at most for the cells, 5 for the card). Leaving settles them slowly. Touch screens and reduced motion get none of it.

**The card sums it all up.** The card now holds the line under the wordmark, the four services as headings with their icons on brass tiles, and the name, role and email; how I work stays on its own page. It forms first, then every piece falls into it from above, lowest first, and the portrait rises last; the heading over it returns once everything has landed. Scrolling back up sends it all up again, top first, and the next part waits until the card is empty. The email line drops only a short way, so tabbing to it never has to scroll the page. On a small card the line under the wordmark gives way, and on phones the card stands upright with the portrait at the top right.

## 14. Revision 8: a bright portrait, a theme toggle, flags, and a new About

**Two portraits.** Light mode shows the bright portrait Jurek made (`light-jurek-bg.png`): its white is turned into transparency and it is laid on the page's paper colour, so it melts into the page with no edge. Dark mode shows the dark portrait. Both are cut the same way, so the switch does not move him. The business card keeps the dark one in both themes, since the card is ink.

**Theme toggle.** A light/dark toggle sits in a pill beside the language switch: "Classic" from toggles.dev (Alfie Jones, MIT), where the sun's rays fold away and a bite turns it into a moon. It follows the system until a visitor picks, remembers the pick, and applies it before the first paint. The new theme opens out across the whole site in a circle from the toggle.

**Flags.** The language switch shows the Norwegian and British flags instead of NO and EN; the language names stay for screen readers and as tooltips.

**The card holds its heading.** "En kort e-post er nok." and the honest line are now the card's own heading, so the card is the whole contact step, and it can be larger (up to 960px). The line "En ekstra hånd med IT-en." left the card, as it repeats the landing's headline.

**About, rewritten.** "Hei, jeg er Jurek." with five years' experience in IT operations, support and security (Microsoft 365, Intune, Entra ID, Azure); three points, each with an icon on a brass tile: Folk først, Løsninger som fungerer, Bygger gjerne selv; then, under a hairline, a row for certifications (a dashed "Flere kommer" chip holds the place until the certificates are added) and links to GitHub and LinkedIn. On short screens the three points keep their titles only; on phones the portrait sits small beside the greeting.


## 15. Revision 9: two services that sort themselves out, an icon rail, a portrait that leans

**Two services instead of four.** Jurek found four service pages too many. Security and Microsoft 365 belong together, and so do IT support and advice, so the site now has two: "Microsoft 365 og sikkerhet" (licences and users, two-factor and access, email, SharePoint and Teams, backup, phishing and security training) and "IT-støtte og rådgivning" (user support, PCs, printers and networks, setup for new hires, choosing vendors and systems, an honest assessment of what you have). The sentence ends in "Microsoft 365" and "IT-støtten". The site descriptions and the card follow.

**Each service in two beats.** A service takes two steps of scrolling. On the first, the heading and the lead stand on the left, and on the right a picture of the work lies in a mess, running off the right edge of the screen like a cropped photo. On the second, the points come in one after another and the picture sorts itself out, one thing at a time, the shields and ticks appearing last. Scrolling back up scatters it again. So the sorting happens when the visitor scrolls, as Jurek asked, and the mess is there to be seen first. The pictures are drawn with the site's own parts, not photographs: for Microsoft 365 and security, twelve people with licence tags (Premium, Standard, Basic) and the way each one signs in (phone, text message, key, or nothing), who line up four to a row by licence, every one with a shield; for IT support and advice, six requests ("Glemt passord", "Skriveren virker ikke", "Ny ansatt starter mandag", "Wifi i møterommet", "Hvilken løsning bør vi velge?", "Er det vi har i dag bra nok?") that lie about and then form a queue, each one ticked off. They are decorative and hidden from screen readers; the points beside them say the same. Without JavaScript the pictures are simply tidy. Short desktop windows tighten the words; phones show the picture short under the points, with four requests; short phones show the points only.

**An icon rail instead of the list.** The sidebar with its label, seven names, rail and knob is gone. In its place stands one icon for every part (shield, headset, route, person, envelope) in pills like the ones in the header; the part on show has its name unfolded beside its icon, and the pointer or keyboard focus unfolds the others. On phones the same icons share the bar along the foot of the screen.

**The portrait leans.** Like the cells in How I work and the card, the portrait in About leans towards a mouse pointer (6 degrees at most), with no shine, since it has no edge for one.

## 16. Revision 10: the services on one page, a sidebar that folds properly, and a floor for type and icons

**One services page.** Jurek asked whether the services could share one page, so the two-beat services of revision 9 are gone and the site has five steps: the landing, the services, how I work, about, and the card. The services page holds the two services side by side, each with its icon, its name and its five points (the leads went; the points carry the content), and under them one picture of the work, running off the right edge of the screen: the twelve people with their licence tags and sign-in badges, and beside them a queue of four requests. The page arrives with the picture in a mess, and a moment later (700 ms) it sorts itself out, one thing after another, shields and ticks last. Coming back from further on, it is already sorted; scrolling back up to the landing sets the mess up again for the next visit. With reduced motion the picture is simply tidy. Since the sentence no longer has anything to roll to, it stays "En ekstra hånd med IT-en." on both of its steps.

**Nothing tiny.** Jurek set a floor: no type under 12px, no icon under 16px. The picture's type is 12 to 14px, its icons 16px and up, and it gives things up rather than shrinking them: a short picture shows two rows of people and three or no requests, a narrow one the people only, and short desktop windows and short phones show the points without a picture. The card's icons are 16px at least.

**The sidebar folds.** The folded names had left a sliver of their first letter showing beside the icons. The name now folds to zero width and unfolds to its full width.

**About.** "Hei, jeg er Jurek." felt odd to meet after scrolling a while. The heading is now "Det er meg dere møter." ("You'll be working with me."), which says what a one-person consultancy means: the person on the site is the person who does the work.

## 17. Revision 11: a simpler services page, a sentence that rolls, and pages that sit higher

**Simpler services.** The services page of revision 10 was too much: two columns of five points and a picture of sixteen things. It now lists the four services in one column, each an icon, a name and one line: Microsoft 365 (setup and tidying: users, licences, email, SharePoint and Teams), Sikkerhet (two-factor, backup and up-to-date phishing training), IT-støtte (someone to ask when something isn't working, from passwords to printers) and Rådgivning (an honest look before you choose a system or a vendor). The card names the same four, two by two.

**A mock-up that tidies itself.** Beside the list stands a mock-up of an admin page, as Jurek suggested: a browser window with a side menu and a tile for each service, drawn with the site's own parts (bars for text, an icon on a brass tile, three people in the Microsoft 365 tile). The window runs a little past the right edge of the screen, like a screenshot cut off there. It arrives with its five parts lying about, slightly turned, and they start sliding into place as soon as the page shows, unhurried (1.4 seconds each, one after another); then the people get their shields and the tiles their ticks. Five moving parts instead of sixteen, and small turns instead of big ones. A short window drops the bars of text, a narrow one the side menu; short phones show the list only. Nothing is under 12px type or a 16px icon.

**The sentence rolls.** From the landing on, the ending of "En ekstra hånd med ..." rolls through the services on its own: IT-en, sikkerheten, Microsoft 365, IT-støtten, veivalgene, one every 2.1 seconds, each giving way upwards as the next rises. It starts once the entrance is over, keeps going on the services page, and rolls back to "IT-en" when the sentence leaves. With reduced motion it does not roll.

**Pages that sit higher.** Jurek found too much dead space above How I work, About and the card, which were centred in the height. They now sit like the sentence does: about a third of the free room above them and two thirds below (grid rows of 0.32fr and 0.68fr), so the eye meets them sooner.

## 18. Revision 12: names in the sidebar, Tjenester in the menu, the sentence rolls from the start

**Every step by name.** Jurek missed seeing what the other steps were, so the sidebar shows an icon and a name for every part, the one on show marked with the pill's ground; nothing unfolds any more. On phones the bar along the foot of the screen is a tab bar, each name under its icon (12px, the floor). The menu in the header on the landing now begins with Tjenester, so all four parts are named there too.

**The sentence rolls from the landing.** The ending of "En ekstra hånd med ..." starts rolling once the landing's entrance is over, every 2.1 seconds instead of 2.6, and keeps rolling on the services page. The mock-up beside the services starts sorting itself as soon as it shows, and takes its time about it. Like the cells and the card, it leans towards the pointer with a soft shine (5 degrees at most).

**About** opens with "Kort om meg." ("A bit about me."), Jurek's pick over "Det er meg dere møter.", and comes before Slik jobber jeg now: landing, Tjenester, Om meg, Slik jobber jeg, Kontakt.

## 19. Revision 13: a card that is a card

**The card.** Kontakt and Om meg had come to look alike: words on the left, Jurek on the right. The portrait now belongs to About alone. Kontakt is the site's one centred page, and its last: the heading "Ta kontakt!" (the brass mark is the exclamation) and its line stand in the middle, and under them lies the card, the size of a card in the hand (640px at most, ID-1 proportions), on ink: the wordmark and the four services at the top, the name, the role and the email at the foot. "En kort e-post er nok." is gone altogether; the line under the heading says what to do. The button on the landing says "Finn ut mer" ("Find out more"). It still forms first, still has its rows fall in from above, still leans towards the pointer. On phones it stands upright.

**Smaller things.** Buttons are pills now, like every other control on the site (the header switches, the chips, the sidebar), instead of the design system's 2px corners. In the mock-up the people are bigger and their shields sit on the shoulder with a thin ring of the page's colour, so the person underneath stays visible. The three points in About have more air between them.

**The sentence shrinks.** It is big on the landing only. Scrolling on to Tjenester it shrinks to the size of the other pages' headings, so every page after the landing opens with a heading of the same size. IT-støtte's line no longer mentions printers: "En å spørre når noe ikke virker, fra passord til nettverk."

**The card is the link.** Clicking anywhere on the card opens the email (the address spreads over the card); only the copy button stands above it. Keyboard focus on the address outlines the whole card.

## 20. Revision 14: the phone pages

**Three screens from Jurek's phone.** About had the lead squeezed beside a small portrait, How I work was three boxes over an empty foot, and Kontakt was a tall card with air inside it and no tab bar. Only the phone layouts changed; a desktop window is as it was.

**About** opens with the greeting and a small round portrait beside it (60 to 84px, cut from the same picture), the lead full width under them, the three points spread evenly over the room that is left, and the rows of chips at the foot, over the bar.

**How I work** on a tall phone (761px and more) lets the brass cell grow to fill the screen, its icon at the top and its words at the foot, like the tile on a desktop; the two other cells keep their icon beside the words. Shorter phones stack the three as before.

**Kontakt** keeps the tab bar. The heading and the card sit together in the middle of the room, and the card is as wide as the screen and as tall as what it holds (the upright 0.7 card is gone): the wordmark, the four services two by two, the name and the role, the email and its button. The foot line stands over the bar.

## 21. Revision 15: a push to turn the page, the ending in brass, one width for all

**A push to turn the page.** Scroll snapping alone was too eager: one notch of a mouse wheel, or a brush of a trackpad, flipped the page. With a mouse or trackpad the wheel now moves one step per push of about 400px of wheel travel (four notches), one step at a time however long the burst; a trackpad's momentum, which tails off, is not a second push. Touch and the keys scroll to the snap points as before, and without the pinned screen nothing changes.

**The ending in brass.** The rolling ending of "En ekstra hånd med ..." is brass like the full stop, so it stands out. On ink it is the brass itself; on paper the brass is too pale for type, so it is a darker brass (`--brass-ink`, #87692f), which reads at over 4.5:1.

**One width.** The mock-up beside the services used to run past the column's right edge, and on wide screens that read as the services page being wider than the rest. It now keeps to the column like every other part.

**The theme circle.** A recording showed the circle of the new theme starting at half the toggle's distance from the edge and ending too small: a browser sizing the transition's snapshot in device pixels on a high-density screen. The circle is now measured in percentages of the snapshot, which holds on any screen.

**Smaller things.** The chip under Sertifiseringer names the badge, PECB Information Security Officer, and links to it on Credly. In a desktop window narrower than 1280px the portrait in About takes less of the width, so each row of chips keeps to one line, and in a short window the empty "Flere kommer" chip steps out. On the card the four services are bigger (38px tiles, 16.5px type on the full-size card; the container units resolve against the card's content box, which the old values had not allowed for).
