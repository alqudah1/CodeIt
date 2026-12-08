// Guides, part 5 of 5. The list is put together in ../guidePages.js,
// which says why it is in parts.

const GUIDES_E = [
  {
    slug: "free-coding-for-kids",
    relatedLessons: [1, 3, 6],
    comparesOptions: ["Scratch", "Code.org, now CodeAI", "Experience CS", "freeCodeCamp", "The p5.js Web Editor"],
    title: "Free Coding for Kids: What Is Actually Free in 2026",
    description: "Six platforms that cost nothing, what each is genuinely good at, and which one to pick by what your child wants to make. Every claim checked against the source.",
    h1: "What is actually free, and which one should we use?",
    // Re-read 18 November 2026. Google CS First was recommended here, with a
    // quote, "checked on 29 August 2026"; Google had shut it down on 30 June
    // 2025. The quote had never been read from a live page. Experience CS,
    // which Google points to, replaces it, and every other quote was read
    // again from its own page.
    lastVerified: "2026-11-18",
    targetQueries: ["free coding for kids", "free coding websites for kids", "best free coding platform for children", "free programming for kids no subscription", "coding for kids without paying", "free alternative to tynker", "free kids coding 2026", "is scratch free"],
    markdown: `**Short answer:** [Scratch](https://scratch.mit.edu/) if your child is new or under about 9. [Code.org](https://code.org/) if you want structured lessons with no account overhead. [freeCodeCamp](https://www.freecodecamp.org/) if they are a teenager who wants to write real code. Everything below is checked against each product's own words, quoted, on 18 November 2026.

There is a lot of "free" in this category that means a free trial, or a free tier that ends at lesson three. These do not: no subscription, no card, and nothing that stops working after a month. All of them are coding websites you open in a browser, and all of them teach real programming rather than a toy version of it.

If you are here because you want your child learning to code without paying, the honest answer is that you can, indefinitely, and most families never need to spend anything.

| Tool | What is free | Best for | Roughly |
|---|---|---|---|
| Scratch | All of it, permanently | A first experience, dragging blocks rather than typing | Under about 9, and up |
| Code.org, now CodeAI | Curriculum, tools and teacher resources | Structured lessons with no account overhead | Primary and secondary |
| Experience CS | Every unit, for teachers and students | A teacher who wants ready-made units that fit into other subjects | Ages 8 to 14 |
| freeCodeCamp | Courses, projects and certifications | A teenager who has decided they want to write real code | Teenagers |
| The p5.js Web Editor | The editor and the library, open source | Visual and generative work in real JavaScript | Teenagers |

Every claim in that column is quoted from the product's own words further down this page.

## Scratch

**Free, permanently.** The Scratch Foundation [states plainly](https://www.scratchfoundation.org/home): *"Scratch is free for everyone. Supporters make that possible."*

Block-based, begun at MIT and now run by the Scratch Foundation, and still the best on-ramp that exists. A child drags blocks together rather than typing, which removes the entire category of problem where a missing semicolon ends the session in tears.

**Best for:** a first ever coding experience, and for children who want to make animations and games and share them.

**Where it stops:** blocks are a floor, not a ceiling. A child who has been in Scratch for two years and wants to build a real web page will need something else, which is the single most common question parents ask in this category.

## Code.org, now CodeAI

**Free, and they have said so again recently.** The organisation [rebranded to CodeAI on 2 June 2026](https://code.org/en-US/codeorg-is-now-codeai), the Hour of Code became the Hour of AI, and they will *"continue to provide free curriculum, tools, and professional learning resources."* The URL did not change and the site is still live, despite a lot of secondhand writing suggesting otherwise.

**Best for:** structured courses, a class or a group, and anyone who wants a path laid out rather than a blank page.

**Where it stops:** it is closed-ended by design. A child who wants to build their own thing and send someone a link will find the walls quickly.

## Experience CS

**Free.** If an older article sent you to Google CS First, it is gone: [Google turned it down on 30 June 2025](https://support.google.com/csfirst/answer/15848549) and deleted the work saved in it. Google points teachers to [Experience CS](https://experience-cs.org/) from the Raspberry Pi Foundation, which [describes it](https://www.raspberrypi.org/blog/experience-cs-the-complete-set-of-units-is-live/) as *"a collection of free, standards-aligned units"* for students aged 8 to 14, three units per grade from grades 3 to 8, built on a school-safe version of Scratch.

**Best for:** a teacher, or a parent running a small group, who wants a ready-made unit that sits inside science, maths or art rather than a separate coding hour.

**Where it stops:** it is Scratch underneath, so it inherits both the strengths and the ceiling.

## freeCodeCamp

**Free, including the certificates.** [Their words](https://www.freecodecamp.org/news/about/): *"Every aspect of freeCodeCamp is 100% free. The courses, the projects, even the certifications."* Project-based, in the browser, covering web development, JavaScript, Python and a great deal more.

**Best for:** a motivated teenager who has decided they want to be able to build things properly.

**Where it stops:** it was not designed for children. There is no hand-holding, no age gating in the interface, and the tone assumes an adult career-changer. A 10-year-old will usually bounce off it, and that is not a criticism of freeCodeCamp. It is not what they built.

## The p5.js Web Editor

**Free and open source.** p5.js describes itself as *"a free and open-source JavaScript library built by an inclusive, nurturing community"*, and the [web editor](https://editor.p5js.org/) runs in the browser.

**Best for:** a teenager who wants to make visual, generative, drawing-based things in real JavaScript with nothing to install.

**Where it stops:** nothing about it is designed for children, and nothing guides you. It is a blank editor and a library, which is exactly right for some people and useless for others.

## What about the paid ones

[Tynker](https://www.tynker.com/pricing/) is the main paid option at this age range: $18/month billed quarterly, $15/month billed yearly at $180, or $468 lifetime, covering up to three children, checked 26 August 2026. It is genuinely better than the free options for pre-readers and for Minecraft and Roblox modding. If neither of those describes your child, start with the free tools and see whether you ever run out of them. Most families do not.

There is more detail in [Tynker alternatives](/guide/tynker-alternative), including when to stay.

## Disclosure: we make one of these

CodeIt has a free plan with no card: ten AI-assisted project builds a month, and the Python lessons and [playground](/playground) stay free regardless. The paid family plan is CA$12 a month, cancellable at any time, in Canadian dollars.

A learner describes a website, game or quiz, plays what comes back, and changes it by moving things and picking colours. A separate view shows what the finished project is made of and opens the lesson behind each idea in it.

**Where we fit that the list above does not:** the gap between Scratch and freeCodeCamp, a child aged 8 to 14 who has outgrown blocks but is not going to sit through an adult curriculum. That gap is the reason CodeIt exists, and if your child is not in it, one of the free tools above is the better answer and this page has tried to say which.

**What we do not do:** no rostering, no LMS integration, no standards alignment, no gradebook. A teacher can run a free class with a class code; a district cannot deploy it.

## How to use this page

Pick by what the child wants to make, not by what the platform claims to teach. A child who wants a game and a child who wants a website will quit different tools at different speeds, and the free ones cost nothing to try, so try two.
## Common questions

**Is Scratch free?**
Yes, permanently. The Scratch Foundation says it plainly on its own site: "Scratch is free for everyone. Supporters make that possible." There is no paid tier, no trial, and nothing that stops working.

**What are the best free coding websites for kids?**
Checked on 18 November 2026: Scratch for a first experience, Code.org for structured lessons, Experience CS if you want ready-made units (it replaced Google CS First, which closed in June 2025), freeCodeCamp for a teenager who wants to write real code, and the p5.js Web Editor for visual work in real JavaScript. All five are free without a card, and each entry on this page quotes the product's own wording.

**Can my child learn to code without paying anything?**
Yes, indefinitely. Most families never need to spend anything. The free tools above cover a first experience through to real JavaScript, and the only gaps worth paying for are icon coding for pre-readers and Minecraft or Roblox modding.

**Is there a free alternative to Tynker?**
For most of what Tynker does, yes. Scratch covers the block years, Code.org covers structured courses, and Experience CS covers ready-made units. The two things the free tools do not replace are icon coding for children who cannot read fluently and the Minecraft and Roblox integrations. If neither of those describes your child, start free and see whether you ever run out.

**Is freeCodeCamp suitable for children?**
It is free, including the certifications, and it is excellent, but it was not designed for children. There is no hand-holding and the tone assumes an adult changing careers. A 10-year-old will usually bounce off it. A motivated teenager will not.

**What is the catch with free coding platforms?**
Usually that "free" means a trial or a tier that ends a few lessons in. The five on this page do not work that way: no subscription, no card, and nothing that expires. The real limit is scope rather than billing. Scratch has a ceiling, Code.org is closed-ended by design, and the two teenager tools guide you not at all.
`,
  },
  {
    slug: "coding-for-kids-by-age",
    relatedLessons: [1, 6, 20],
    // Kodable's own prices, from kodable.com/parents and kodable.com/plans,
    // read 31 August 2026. The family plans and the school site licences are
    // different products and this page is the one that says so, so it quotes
    // both and declares both.
    quotedPrices: ["US$24.99", "US$119.99", "US$199.99", "US$1,750", "US$2,500", "US$3,500"],
    comparesOptions: ["Ages 5 to 7: before reading is fluent", "Ages 8 to 11: the block years", "Ages 12 to 15: the gap where children quit", "Ages 16 and up: use the real thing"],
    title: "Coding for Kids by Age: 5-7, 8-11, 12-15, 16+",
    description: "What actually works at each age, why the wrong tool at the right age is the usual reason a child quits, and when to move them on. Sourced and dated.",
    h1: "Which coding tool suits my child's age?",
    lastVerified: "2026-08-29",
    targetQueries: ["coding for kids by age", "best coding app for 6 year old", "coding for 8 year old", "coding for 10 year olds", "what age should kids start coding", "coding for teenagers beginner", "is my child too young to learn to code", "when to move from scratch to python"],
    markdown: `**The short version:** ages 5 to 7 need pictures rather than words. 8 to 11 is where blocks work and most children start. Around 11 or 12 blocks stop being satisfying and the wrong move here is the usual reason a child quits. For teenagers, adult tools work and are better, and Python is usually the right first text language.

Parents of 8, 9 and 10 year olds ask this most often, and the answer for that group is almost always Scratch first, then a decision at 11 or 12 about whether to move to Python or to the web.

The common mistake is not starting too early. It is leaving a child in a tool they have outgrown, because the subscription is already paid and the tool still technically works.

Everything below is checked against each product's own site, quoted where it matters, on 29 August 2026.

## Ages 5 to 7: before reading is fluent

At this age the constraint is not intelligence, it is reading speed. A tool that requires reading each block will exhaust a five-year-old before they build anything.

**[ScratchJr](https://www.scratchjr.org/).** Their site states it is for *"young children (ages 5-7)"*. Picture blocks, no text, made for exactly this window. This is the default recommendation.

**[Kodable](https://www.kodable.com/parents).** Paid for families: a seven-day trial with no card, then US$24.99 a month, US$119.99 a year, or US$199.99 once, covering up to four children. The free Kickstart plan people mention is on the school plans page, where the paid tiers run US$1,750, US$2,500 and US$3,500 a year per site. Do not assume either price is the other.

**Tynker**: [icon coding for pre-readers](https://www.tynker.com/pricing/) is genuinely well built and one of the few paid things at this age worth the money. Family plans are $18/month quarterly, $15/month yearly at $180, or $468 lifetime for up to three children.

**Not us.** CodeIt asks a child to describe what they want in words. A five-year-old who cannot yet type a sentence will not get far. We are honest about that on our own pricing page and we will be honest about it here.

## Ages 8 to 11: the block years

This is the sweet spot for block coding and where most children start and stay for two or three years.

**[Scratch](https://scratch.mit.edu/).** *"Scratch is free for everyone"* (Scratch Foundation). Still the best on-ramp that exists, and the community is a large part of why. If your child is happy here, there is no reason to pay anyone anything.

**[Experience CS](https://experience-cs.org/).** Free units from the Raspberry Pi Foundation for ages 8 to 14, built on a school-safe Scratch. It replaced Google CS First, which closed on 30 June 2025 (checked 18 November 2026). Best if you want structure rather than a blank canvas.

**[Code.org](https://code.org/).** Now CodeAI since 2 June 2026, still free, still at the same address. Courses with a path through them.

**Where CodeIt starts to fit:** the top of this band, around 10 or 11, for a child who wants to make a thing and share it rather than complete a course.

## Ages 12 to 15: the gap where children quit

This is the hard part, and it is the reason this site exists.

Blocks start feeling babyish somewhere around 11 or 12. But the adult text-code tools assume motivation a 12-year-old has not built yet, and the drop from dragging a block to a blank file with a blinking cursor is where most children stop coding permanently.

**What works:** anything where they still make something they care about on day one, but the real code is visible. **What fails:** a syntax course. They will complete two lessons and never return.

**[The p5.js Web Editor](https://editor.p5js.org/).** p5.js is *"a free and open-source JavaScript library"*, and the editor runs in the browser with nothing to install. Excellent for a 14-year-old who wants to make visual things. No guidance at all, which suits some children and loses others.

**Code.org** continues to work here, and its later courses are text-based.

**Where CodeIt fits, plainly:** this band is the whole reason we exist. A learner describes a website, game or quiz, plays it, changes it by moving things and picking colours, and a separate view shows what the finished project is made of and opens the lesson behind each idea in it. [Free plan, no card](/pricing), ten AI-assisted builds a month, lessons and playground free regardless. Paid family plan CA$12 a month in Canadian dollars.

If your 13-year-old is thriving in Scratch, leave them there. This band is about the ones who have stopped.

## The one rule that matters more than the age bands

Ages are a starting guess, not a verdict. A confident 9-year-old belongs in the 12-to-15 advice and a hesitant 13-year-old belongs in Scratch, and neither is a problem.

Watch what happens when they get stuck. A child in the right tool gets annoyed and tries again. A child in the wrong tool goes quiet and finds something else to do. That signal is more reliable than any age range on this page, including ours.

## Ages 16 and up: use the real thing

At this point the honest advice is to stop using anything designed for children.

**[freeCodeCamp](https://www.freecodecamp.org/).** *"Every aspect of freeCodeCamp is 100% free. The courses, the projects, even the certifications."* Project-based, serious, and the right answer for a teenager who has decided they want this.

**The p5.js editor**, a plain text editor, or whatever a working developer uses. A 16-year-old who wants to build things should be building them with the tools that build things.

**Not us, mostly.** CodeIt goes to 18 and the lessons are useful for a late beginner, but a motivated 16-year-old is better served by freeCodeCamp and we would rather say so.

| Age | Where most children actually are | What fits |
|---|---|---|
| 5 to 7 | Reading is not fluent yet | Pictures and icons, not words on a screen |
| 8 to 11 | The block years | Scratch and its relatives, where a missing semicolon cannot end the session |
| 12 to 15 | The gap where children quit | Something that produces a visible result fast, and shows the real code behind it |
| 16 and up | Ready for the real thing | The tools adults use, not a version made simpler |

Every row is argued in the section of the same name below, including where we are not the answer.

## Common questions

**What age should kids start coding?**
Five is old enough if the tool uses pictures rather than words. The constraint at that age is reading speed, not intelligence. ScratchJr states it is for ages 5 to 7 and is the default recommendation. Most children start between 8 and 11, which is where block coding works best.

**Is my child too young to learn to code?**
Almost certainly not, but the tool matters more than the age. If they cannot read fluently, anything that requires reading each block will exhaust them before they build anything. Use picture and icon tools until reading is comfortable, then blocks.

**What is the best coding app for a 6 year old?**
ScratchJr, which is free and built for exactly this window. Kodable is worth a look but is paid for families, with a seven-day trial rather than a free tier. Tynker's icon coding for pre-readers is genuinely well built and one of the few paid things at this age worth the money. CodeIt is not the answer here: it asks a child to describe what they want in words.

**What should an 8 or 10 year old use?**
Scratch, almost always, and there is no reason to pay anyone if they are happy there. Experience CS adds ready-made units on top of Scratch, and Code.org gives a path through courses. Around 10 or 11 a child who wants to make a thing and share it rather than complete a course starts to outgrow this band.

**When should we move from Scratch to Python?**
Not on a date. Blocks start feeling babyish around 11 or 12, and the wrong move at that point is the usual reason a child quits. Python suits children around 12 and up who asked for it, or who are heading toward school computer science. Below that, setup friction and text-only output cause more quitting than the language is worth.

**What works for a beginner teenager?**
At 16 and up, stop using anything designed for children. freeCodeCamp is free, project-based, serious, and the right answer for a teenager who has decided they want this. The p5.js Web Editor suits visual and generative work. Between 12 and 15 the need is different: something that produces a visible result fast and shows the real code behind it, because a syntax course loses them in two lessons.

**How do I know if the tool is wrong for my child?**
Watch what happens when they get stuck. A child in the right tool gets annoyed and tries again. A child in the wrong tool goes quiet and finds something else to do. That signal is more reliable than any age range on this page, including ours.
`,
  },
  {
    slug: "best-coding-platforms-for-kids",
    relatedLessons: [1, 9, 31],
    comparesOptions: ["Scratch", "Code.org, now CodeAI", "Tynker", "CodeMonkey", "CodeIt"],
    // CodeMonkey's own prices, read from app.codemonkey.com/home-plans.
    // Corrected 31 August 2026 from US$7 and US$12 to US$8 and US$13, which
    // is what the page said then. Re-read 13 November 2026 and CodeMonkey had
    // cut them back to US$7 and US$12 (quarterly 10 and 18). Google's AI Mode
    // cites this page at position 1 to 3 for parents asking what to buy and
    // what it costs a month, so a stale price here is repeated to them.
    // Re-read 25 November 2026: back up to US$8 and US$13 (quarterly 11, 20).
    quotedPrices: ["US$8", "US$13", "US$20", "US$11", "US$27"],
    // Title rewritten 18 November 2026. Search Console, 28 days: 1,492
    // impressions at position 4.8 and 23 clicks. The searches it is shown for
    // name a product: "codemonkey alternatives" (position 2.9), "tynker vs
    // scratch" (8), "codakid alternatives" (2.6), "scratch vs tynker" (5.9).
    // The old title named none of them, so a parent looking for an
    // alternative to one did not see it in the result. Same page, same
    // content; the title now says what is on it.
    title: "Kids Coding Platforms Compared: Scratch, Tynker, CodeMonkey",
    description: "Looking for a Tynker, CodeMonkey or Scratch alternative? What each is best at, what it costs a month, and the child it is wrong for. Prices checked 25 November 2026.",
    h1: "Which coding platform should my child use?",
    lastVerified: "2026-12-08",
    targetQueries: ["best coding platform for kids", "best coding app for kids", "best coding website for kids 2026", "tynker vs code.org vs scratch", "codemonkey vs tynker", "scratch vs tynker", "which coding platform for my child", "best coding program for kids", "kids coding platform comparison"],
    markdown: `**Short answer, by situation.** Under 8 and not reading fluently: Scratch first, Tynker if you want icon coding and can pay. A school or a structured course at no cost: Code.org. A child who likes puzzles and wants text code early: CodeMonkey. A child past blocks who wants to make things rather than take a course: keep reading, and note that we make one of the options on this list.

Prices below were read from each product's own pricing page on 25 November 2026.

Most roundups of this kind rank the four by popularity, which is not a property of your child. The useful question is which one is wrong for them, and every one of these is wrong for somebody.

| Platform | Cost | Best for | Wrong for |
|---|---|---|---|
| Scratch | Free | A first experience, roughly 7 to 11 | A child who has outgrown blocks, and teenagers who want real code |
| Code.org, now CodeAI | Free | Structured courses at no cost, and classrooms | Open-ended making, and anyone wanting a product rather than a curriculum |
| Tynker | $15 to $18 a month, or $468 once | Pre-readers, and Minecraft or Roblox modding | A child who wants to build their own thing rather than follow a path |
| CodeMonkey | US$8 to US$20 a month | Puzzle-lovers, and a clear line from blocks into text code | A child who wants to make something of their own |
| CodeIt | CA$12/month, free tier | Ages 8 to 14, past blocks, wants evidence not badges | Pre-readers, Minecraft, and district rollouts |

Prices are each product's own, in each product's own currency, so convert before comparing. The detail behind every row is below.

## Scratch

Free, from the Scratch Foundation, and the reason most children in the world have written any code at all. Blocks snap together, there is nothing to install, and the shared project library is enormous.

**Best for:** a first experience, roughly ages 7 to 11. Nothing else is a better on-ramp and nothing else is as safe a first step.

**Where it stops:** Scratch does not have a next step and does not claim to. It teaches sequencing, loops and conditions in blocks, and then a child gets good at it and there is nowhere to go inside Scratch. That is not a flaw, it is a scope decision by a research group, but it is the single most common reason a parent starts looking at this page.

**Wrong for:** a child who has already made a dozen Scratch projects and is bored, and a teenager who wants to write real code.

## Code.org, now CodeAI

Free, and it stays free. On 2 June 2026 it [rebranded to CodeAI](https://code.org/en-US/codeorg-is-now-codeai), with the Hour of Code becoming the Hour of AI, and it continues to provide free curriculum, tools and professional learning.

**Best for:** structured courses at no cost, and classrooms. Its curriculum work is serious and there is more of it, free, than anyone else offers.

**Where it stops:** it is closed-ended by design. A child works through prepared activities. If what they want is to build their own thing and send someone a link, this is the wrong shape.

**Worth knowing:** the rebrand moved the organisation's centre of gravity toward AI literacy. If you came looking for the coding curriculum specifically, it is still there, but it is no longer the headline. We wrote about [what actually changed](/guide/code-org-is-now-codeai).

**Wrong for:** open-ended making, and a family that wants a product rather than a curriculum.

## Tynker

Paid. From [their pricing page](https://www.tynker.com/parents/pricing/): $18/month billed quarterly, $15/month billed yearly, or $468 once for lifetime. All three cover up to three children, with a 30-day money-back guarantee, and they advertise 5,000+ lessons.

**Best for:** two things nobody else does as well. Icon coding for children who cannot yet read fluently, and Minecraft and Roblox modding for children who already play those games. Both are maintained and both work.

**Where it stops:** it is a course library. The common failure is a subscription bought for a 7-year-old that is still being paid at 11, when the child has outgrown blocks and the text courses feel like homework. At that point cancel it; the library is not the problem, the fit is.

**Wrong for:** a child who wants to build their own thing rather than progress through a path. We wrote a longer look at [when Tynker is still the right answer](/guide/tynker-alternative).

## CodeMonkey

Paid, aimed at grades K to 8. From [their home plans](https://app.codemonkey.com/home-plans): individual US$8/month billed yearly for one child, family US$13/month billed yearly for three, homeschool US$20/month billed yearly for five. Quarterly billing is higher: US$11, US$20 and US$27. It teaches block coding first, then text in CoffeeScript and Python, through game-based challenges.

**Best for:** a child who likes puzzles and rewards, and a parent who wants a clear line from blocks into real text code. The progression is well built and it does move children into typing actual syntax, which is more than most block products manage.

**Where it stops:** every challenge has a correct answer. That is what makes the progression work, and it is also the thing that has aged fastest, because a puzzle with one right answer is exactly what an assistant solves in a second. A child who has worked out that they can ask for the answer will.

**Wrong for:** a child who wants to make something of their own, and any family for whom CoffeeScript being a first text language is a concern. It is a real language and a reasonable teaching choice, but it is not one they will meet again.

## CodeIt

This is us. Weigh it accordingly, and read the disclosure below before you weigh it at all.

A learner describes a website, game or quiz and gets a working version they can play. They change it by moving things, picking colours and fonts, or asking in plain language. A separate view shows what the finished project is made of, and every programming idea in it opens the lesson behind it. There are [31 beginner Python lessons](/lessons) and a Python playground.

The part that is genuinely different: the comprehension questions are generated from the learner's own file. The right answer is whatever they actually wrote, so it cannot be answered from a textbook. The wrong options are other real values from the same project where there are any, and plain numbers otherwise. Only first attempts count. What a parent gets is a sentence about what their child could explain, not a completion percentage.

Free plan, no card, ten AI-assisted builds a month, with lessons and the playground free for everyone. Family plan CA$12/month, cancellable at any time. That is Canadian dollars against US dollars for Tynker and CodeMonkey, so convert before comparing.

**Best for:** ages 8 to 14, past blocks, wants to make things, and a parent who wants evidence rather than a badge.

**Wrong for:** pre-readers, where Tynker is better. Minecraft and Roblox, which we do not do at all. District rollouts, because there is no rostering, no LMS integration, no standards alignment and no gradebook; a single teacher can run a free class with a class code. And anyone who wants a curriculum to hand over and walk away from, which is Code.org or Tynker.

## What the four have in common

All of them answer the same question: how does my child produce code? Blocks, puzzles, guided courses, badges. That question was genuinely hard for twenty years and each of these is a good answer to it.

It is not hard any more. A child with an assistant open has a working game in under a minute. The question that replaced it is whether they understood any of it, and that is a different thing to build for.

## How to actually choose

Ignore the rankings, including this one. Three questions settle it:

1. **Can they read fluently?** If not, the list is Scratch or Tynker and everything else is unusable for them.
2. **Do they want a course or a thing?** A child who wants to finish a path is served by Code.org, Tynker or CodeMonkey. A child who wants to make something and show someone is not.
3. **What happens when they get stuck?** A child in the right tool gets annoyed and tries again. A child in the wrong tool goes quiet and finds something else to do. That signal beats every age range on this page.

## Disclosure

We build CodeIt, which is one of the five options above. A comparison written by one of the products is worth reading sceptically. The test is whether it tells you when to buy a competitor. If a page like this never sends you elsewhere, it is an advert.
## Common questions

**What is the best coding platform for kids?**
There is no single one, and a page that names one without asking about your child is selling something. Under 8 and not reading fluently: Scratch, or Tynker if you want icon coding and can pay. A structured course at no cost: Code.org, now CodeAI. A child who likes puzzles and wants text code early: CodeMonkey. A child past blocks who wants to make things rather than take a course is the case we built CodeIt for.

**Scratch vs Tynker: which should we start with?**
Scratch is free, from the Scratch Foundation, and the best on-ramp there is for roughly 7 to 11. Tynker costs money and earns it in two cases Scratch does not cover: icon coding for children who cannot yet read fluently, and Minecraft and Roblox modding. If neither describes your child, start with Scratch and keep the money.

**Is Tynker better than Scratch?**
Not for most children. Scratch is free and as good a first step as exists. Tynker is better in two cases only: a child who cannot read fluently yet, and a child who wants Minecraft or Roblox modding. For anyone else, Tynker is paying for a path Scratch gives away.

**What is a free alternative to Tynker?**
Scratch for blocks, Code.org (now CodeAI) for structured courses, and, once a child has outgrown blocks, CodeIt's free plan for typed Python and making their own games. None of them replaces Tynker's Minecraft and Roblox modding, which is the one thing worth paying it for. There is more in our [Tynker alternatives guide](/guide/tynker-alternative).

**CodeMonkey vs Scratch: which one?**
Scratch is free, open-ended and block-based: a child makes whatever they like and shares it. CodeMonkey is paid and puzzle-based: each challenge has one right answer, and the course moves a child from blocks into typed CoffeeScript and Python. Start with Scratch. Move to CodeMonkey only if your child likes puzzles more than making things and is ready to type.

**How much does CodeMonkey cost?**
Read from its home plans page on 25 November 2026: US$8 a month for one child or US$13 for three, billed yearly, and US$20 a month for a homeschool plan of five. Billed every three months it is US$11, US$20 and US$27. Its prices have gone down and back up since September, so check before paying.

**What websites are like Scratch?**
For the same block coding: [Snap!](https://snap.berkeley.edu/) from Berkeley, which goes further into computer science, [ScratchJr](https://www.scratchjr.org/), a free app for ages 5 to 7, and [MIT App Inventor](https://appinventor.mit.edu/), free in the browser, which makes real phone apps from blocks. For a child who has outgrown blocks, see [what to use after Scratch](/guide/after-scratch).

**CodeMonkey vs Tynker: what is the difference?**
Tynker is a course library advertising 5,000+ lessons, strongest on pre-readers and game modding, covering up to three children for $15 to $18 a month. CodeMonkey is a puzzle progression that moves a child from blocks into text code in CoffeeScript and Python, US$13 a month billed yearly for three children. Tynker is broader. CodeMonkey gets a child typing real syntax sooner, though every challenge has one correct answer, which is exactly what an assistant solves in a second.

**Is Code.org still free now that it is CodeAI?**
Yes. It rebranded on 2 June 2026, the Hour of Code became the Hour of AI, and the free curriculum, tools and professional learning are still there. The emphasis moved toward AI literacy, so the computer science material is no longer the headline, but it did not go away and the address did not change.

**How much do coding platforms for kids cost?**
Read from each product's own pricing page on 25 November 2026. Scratch and Code.org are free. Tynker is $18 a month billed quarterly, $15 billed yearly, or $468 once, all covering up to three children. CodeMonkey runs US$8 to US$20 a month depending on the plan. CodeIt has a free tier and a CA$12 family plan. Three different currencies, so convert before comparing.

**How do I choose one for my child?**
Three questions settle it. Can they read fluently, because if not the list is only Scratch or Tynker. Do they want a course or a thing to show someone. And what happens when they get stuck: a child in the right tool gets annoyed and tries again, a child in the wrong tool goes quiet and finds something else to do. That last signal beats every age range on this page.
`,
  },
];

export { GUIDES_E };
