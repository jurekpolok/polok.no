# polok.no website: design spec

Date: 2026-09-28
Status: draft for Jurek's review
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
5. Confirm the promises in the copy: free first conversation, "som regel før lunsj", stop billing when the job is done, Oslo.
6. Where to host: any static host works with `public/` as the publish folder.

## 7. Out of scope (YAGNI)

Contact form, blog, CMS, analytics, cookie banner, the check-up tool (unless C is chosen), service subpages.
