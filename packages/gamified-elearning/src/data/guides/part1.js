// Guides, part 1 of 5. The list is put together in ../guidePages.js,
// which says why it is in parts.

const GUIDES_A = [
  {
    slug: "glitch-for-classrooms",
    relatedLessons: [1, 9],
    title: "Glitch for Classrooms: What Teachers Use Now",
    description: "Glitch ended hosting in July 2025. A teacher's replacement guide: remixable starters, age gates, Chromebook fit, and what to do with old projects.",
    h1: "My class used Glitch. What do we use now?",
    lastVerified: "2026-11-20",
    targetQueries: ["my class used Glitch for coding projects what should we use now", "glitch alternative for classroom", "glitch shut down what do teachers use", "free coding platform for middle school no installs", "remixable starter project for a class like glitch", "coding site for students under 13 chromebook", "replacement for glitch and replit teams for education", "student web hosting age requirements school"],
    markdown: `**Short answer:** for most classes, the closest working replacements are [CodeHS Free](https://codehs.com/free) if you want a full course and roster in one place, [Pickcode](https://pickcode.io/) if you want a lighter tool with starter code and assignments, and [Neocities](https://neocities.org/) or the [p5.js Web Editor](https://editor.p5js.org/) if you only need students to build and share small web projects. None of them reproduce the exact Glitch loop (one link, thirty remixes, thirty live URLs in a minute), and it is worth knowing that before you plan the unit.

This page is only about classroom use. If you are looking for general hosting for your own projects, that is a different question, covered separately in [Glitch shut down: where beginner web projects live now](/guide/glitch-shutdown).

## Two more deadlines land this week

Two more classroom tools closed at the end of August 2026. Checked again on 20 November 2026:

- **[GitHub Classroom closed on 28 August 2026](https://github.blog/changelog/2026-08-27-github-classroom-deprecated).** GitHub took down the Classroom website and its APIs. GitHub accounts, repositories and organizations were not affected, but classroom data such as assignment names, tests defined outside repositories and LTI rosters is deleted. [Classroom 50](https://classroom50.org/), free and open source from the CS50 team, does the same job on top of GitHub and was running on 20 November 2026.
- **Trinket.io closed on 31 August 2026,** but its founders released the code as open source and [Strive now runs it free at trinket.strivemath.org](https://www.strivemath.com/blog/trinket-free-for-teachers), with Python, HTML, CSS, JavaScript and p5.js in the browser. Trinkets that were not exported before the date are not there; a teacher who exported can carry on.

Add these to Glitch (July 2025) and [Replit's Teams for Education](/guide/replit-teams-for-education-shut-down) (retired 1 August 2024), and four of the browser-based classroom tools teachers relied on have closed inside two years. That is the context you are planning in, and it is a reasonable argument for choosing tools that either charge money or are backed by a foundation, rather than free products from venture-funded startups.

## What Glitch actually gave you

It helps to separate the four things Glitch did, because they replace separately.

1. **Remixable starters.** You posted one link; every student clicked Remix and had a private, working copy. No accounts to pre-create, no zip files, no git.
2. **Instant hosting.** Every project had a live URL from the first save, so students could show each other and take the link home.
3. **Zero-install editing.** It ran in a browser tab on a locked-down Chromebook with no admin rights.
4. **Small server-side projects.** Node and Express apps, not just static pages.

Point 1 is the hard one. Almost every replacement below asks the student to sign in before they can fork anything, and the sign-in is where age policy stops you.

## The age gates, which usually decide it

For a middle-school class this is the deciding constraint, not features. Verified today against each platform's own terms:

Every option below needs an account, and an email address to create one. All are browser-based, so they run on a managed Chromebook with nothing to install.

| Platform | Age minimum | School email or admin needed | Remix / fork flow | Live URL | Cost |
|---|---|---|---|---|---|
| [CodeHS Free](https://codehs.com/free) | Teacher creates student accounts; no public age gate found (unverified) | No | Starter code in assignments; sandbox for free builds | Web projects run in CodeHS | Free, no card |
| [Pickcode](https://pickcode.io/) | Unverified | No | Lessons with starter code | Shareable project links (unverified) | Free tier for unlimited projects; Pro $500/teacher/yr + ~$5/student/semester |
| [Scratch](https://scratch.mit.edu/educators/) | Teacher Accounts create student accounts without student email | No | "Remix" is native and closest in spirit to Glitch | Project page URL | Free |
| [p5.js Web Editor](https://editor.p5js.org/) | Unverified | No | Duplicate a sketch (sign-in needed to save) | Yes, sketch URL | Free |
| [Neocities](https://neocities.org/) | Terms state no minimum for account creation | No | None, upload files | Yes, free subdomain | Free: 1 GB, 200 GB bandwidth, file-type limits. Supporter $5/mo |
| [GitHub Pages](https://pages.github.com/) + template repos | **13+** | No | "Use this template" is the nearest true remix | Yes | Free |
| [GitHub Codespaces](https://github.com/features/codespaces) | **13+** | No | Open any repo in a browser VS Code | Port forwarding, not permanent hosting | Free personal tier: 120 core-hours, 15 GB-months/mo |
| [Classroom 50](https://classroom50.org/) | 13+ (rides on GitHub accounts) | You own a GitHub org | Assignment repos, autograded | Via GitHub Pages | Free, open source |
| [CodeSandbox](https://codesandbox.io/) | Unverified | No | Fork | Yes | Free: 400 credits/mo, 20 sandboxes; freezes when credits run out |
| [StackBlitz](https://stackblitz.com/) | Unverified | No | Fork | Yes | Free tier |
| [Netlify](https://www.netlify.com/) | **13+** | No | Drag-and-drop deploy | Yes | Free tier, no card |
| [Vercel](https://vercel.com/) | **16+** | No | Deploy from repo | Yes | Free tier |
| [CodePen](https://codepen.io/) | Terms state services are **not available to minors under 18**; 13–17 require a guardian-created and guardian-managed account | No | Fork a pen | Pen URL, not a site | Free tier |
| [itch.io](https://itch.io/) | 13+ to use; **18+ or parental consent to publish** | No | None | Yes, game page | Free |

Two entries in that table surprise most teachers. **Vercel is 16+, not 13+**: most guides get this wrong, and it quietly rules out every middle school. **CodePen's terms are stricter than its reputation**: they state the service is not available to minors, with 13–17-year-olds requiring a guardian-managed account. Read that clause yourself before you put thirty student sign-ups through it.

"Managed Chromebook" above means the tool is browser-only and needs no local install. It does not mean your district has allowlisted the domain. Ask your admin to allow the site and any preview subdomains before the lesson, not during it.

## Choosing by what you used Glitch for

**You posted one starter link and everyone remixed it.** Scratch is the only mainstream tool where remix works exactly as it did on Glitch, but it is blocks, not HTML. For text-based work, the honest closest match is a **GitHub template repository**: you build one repo, tick "Template repository" in settings, and students click "Use this template" to get their own copy. That requires 13+ accounts and about twenty minutes of setup pain the first time. For under-13 classes, CodeHS and Pickcode solve it a different way: the teacher issues the accounts and attaches starter code to an assignment, so no student ever signs up for anything.

**Students needed a live URL to share.** Neocities is the least encumbered option: a free account, 1 GB, a real URL, no card, and terms that set no account minimum age. GitHub Pages is better if you want version history and are 13+. Skip Vercel for school-age classes on the age rule alone.

**No installs on locked-down machines.** Every option here is browser-only. If you just need students to edit files without any account at all, [vscode.dev](https://vscode.dev/) opens a full editor in a tab and can open a local folder, with no sign-in and no hosting.

**Small Node or Express projects.** Be prepared for disappointment. Free hosting for student-run servers has largely gone; [Render](https://render.com/), [Railway](https://railway.com/) and [Fly.io](https://fly.io/) all want a repo, an account and usually a card, and their free tiers sleep or expire. GitHub Codespaces is the closest thing left, and its forwarded ports are for development, not for a public class showcase. If your unit depended on a live Node backend per student, plan to rewrite it as front-end JavaScript or budget for hosting.

## Your old class projects

Glitch code was downloadable from the dashboard through the end of 2025; that route is closed now. Redirects had to be configured before 31 December 2025 and were promised to work "at least through the end of 2026", so any glitch.me link in a course page, handout, LMS module or student portfolio is on a clock that runs out within months. Repoint them now. Note that glitch.com itself now redirects to the company blog, which is why searching for classroom guidance still surfaces a dead product's own marketing.

If you did not export, check whether projects were ever pushed to GitHub, and check the Internet Archive for the rendered page. That gets you the front-end HTML and CSS of a static project, though not a Node backend or its data.

---

### Disclosure: about CodeIt

**CodeIt can run a class, but it is not a district product, and this page would be dishonest if it implied otherwise.** A teacher can make a class for free: children join at codeitlearn.com/join with a class code and a first name, with no emails and no passwords to hand out, and the teacher sees each child's games and the sentences they typed. There are twelve free 45-minute lesson plans. What it does not have: rostering through Clever, ClassLink or Google Classroom, LMS integration, standards alignment, a gradebook or assignments, and a district plan. A teacher replacing Glitch for a course with graded projects will miss those. If you are that teacher, the recommendation above stands: CodeHS, Pickcode, Classroom 50 with GitHub Pages, Neocities or the p5.js editor.

CodeIt is a browser-based studio built for ages 8 to 14. A learner describes a website, game or quiz and gets a working version they can play. They change it by moving things on the page, picking colours and fonts, or asking for what they want. A tab then shows what the project is made of and opens the lesson behind each idea it used. A child under 13 uses a parent-managed, email-verified profile, and **managed under-13 profiles cannot publish publicly**; independent accounts start at 13. The free plan does not expire, needs no card, and includes ten assisted project builds a month and one managed learner profile under a parent view. The family plan is CA$12/month, cancellable any time. There are 31 beginner Python lessons; there is no web curriculum, because the web side is the builder rather than a course. The honest fit is a homeschool parent, a small after-school club, or one or two children, not a class.

---

*Last verified: 25 August 2026, and the closures above again on 20 November 2026. Age policies and free tiers change; check each platform's own terms before committing a class to it.*

## Questions teachers ask

**Is Glitch coming back for education?** No. Hosting and user app profiles ended on 8 July 2025, citing operational costs and misuse. The company still publishes, but there is nothing to remix.

**What is the closest thing to Glitch's remix button?** Scratch for blocks, GitHub template repositories for text-based code, and teacher-issued starter code in CodeHS or Pickcode when students are under 13.

**Can under-13 students publish a website?** Rarely under their own account. Neocities' terms set no account minimum; GitHub and Netlify require 13, Vercel 16, and CodePen's terms are stricter still. The usual workaround is a single teacher-owned host where student work is uploaded under the teacher's account.

**We used Replit Teams for Education before Glitch. Is Replit an option again?** The K-12 classroom management product was retired on 1 August 2024 and has not returned. On 20 November 2026 replit.com/education was a not-found page, and Replit's education work since has been government deals rather than a product a teacher can sign a class up to.`,
  },
  {
    slug: "after-scratch",
    relatedLessons: [1, 2, 4],
    // CodeMonkey's own prices, from app.codemonkey.com/home-plans, re-read
    // 13 November 2026, when they had dropped from 8 and 13 to 7 and 12, and
    // again 25 November 2026, when they were back at 8 and 13.
    // They were once written as bare "$8" and "$13", which slipped
    // past the price guards entirely: an unmarked dollar amount is not read as
    // a second currency, so a competitor's US price could sit on the page
    // undeclared. Marking them US$ is what the rest of the site does and what
    // the guard is for.
    quotedPrices: ["US$8", "US$13", "US$14.99", "US$15", "US$468", "US$24.99", "US$119.99", "US$199.99"],
    title: "What to Use After Scratch, Before Python",
    description: "Your kid outgrew Scratch but isn't ready for Python. Here's how to tell if they're actually ready, why the Python jump fails, and what to pick instead.",
    h1: "What to use after Scratch, before Python",
    lastVerified: "2026-11-15",
    targetQueries: [
      "what to use after scratch",
      "what comes after scratch for kids",
      "is my child ready to move on from scratch",
      "scratch to python transition kids",
      "best coding language after scratch age 10",
      "block coding to text coding for kids",
      "coding for 10 year old after scratch",
      "scratch alternatives for older kids"
    ],
    markdown: `**Short answer:** for most kids aged 9 to 13 who have outgrown Scratch, HTML, CSS and JavaScript in a browser is a better next step than Python. The feedback stays visual and immediate, there is nothing to install, and the thing they build is a real thing they can look at. Python is the right next step for a narrower group, kids around 12 and up who asked for it by name, or who are heading toward data, AI, or school computer science.

But before you pick anything, check whether your kid is actually ready to leave Scratch. Most are not yet, and the signal parents usually read as readiness is something else entirely.

## Is your kid actually ready to leave Scratch?

### The false signal: boredom

"I'm bored of Scratch" almost never means "I have outgrown these concepts." It usually means one of three much smaller things: they have run out of project ideas, their project got big and managing sprites and scripts became tedious, or their friends moved on and the social pull went with them.

Here is a quick test. Give them three challenges. If your kid has genuinely outgrown Scratch, each should take under an hour.

1. Add a high score that survives closing the project.
2. Make the game two-player on one keyboard.
3. Add a 60-second timer that ends the game and shows a results screen.

If any of those stumps them, the ceiling they hit was not Scratch's. The fix is a harder project, not a new platform. [Scratch](https://scratch.mit.edu/) is free and has an enormous remix community, so there is no cost to staying another six months.

### The real signals

Look for three or more of these:

| Signal | What it sounds like | Why it counts |
|---|---|---|
| Fighting the tool's limits, not the tool | "How do I make this a real website?" "How do I make it save?" | They want things blocks cannot express |
| Curiosity about what is underneath | Right-clicking a website and picking Inspect; "how did they make this?" | Text code is now an answer to a question they already have |
| Reading and typing tolerance | Can read an error message aloud and type for 20 minutes without melting down | Text coding is a reading and typing task before it is a logic task |
| Debugging stamina | Stays with a bug for 10 minutes without asking for rescue | Text code produces far more failure per unit of progress |
| Wants an audience outside Scratch | Wants people who are not on Scratch to be able to open the thing | Web output has a natural audience; a terminal does not |

If your child is under 8, or still reading slowly, stay in blocks longer. Nothing is lost by waiting. [codeSpark](https://www.beginlearning.com/codespark/pdp) is word-free, so it works for kids who cannot read yet; it is now part of Begin Learning and its own domain redirects there. [Kodable](https://www.kodable.com/parents) covers roughly ages 4 to 10 and is paid for families: a seven-day trial, then US$24.99 a month, US$119.99 a year, or US$199.99 once, for up to four children. Its free Kickstart plan is on the school plans page, not the parent one. A pre-reader pushed into typed code will fail at reading, not at programming, and will not be able to tell the difference.

## Why the jump straight to Python is where most kids quit

Python is not a hard language. The problem is what happens to the reward-per-effort ratio on day one.

| What Scratch gave them | What Python day one takes away |
|---|---|
| Runs instantly in a browser | Install, editor setup, "python is not recognized as a command" |
| Errors are visible and recoverable | A red traceback; \`IndentationError\` caused by invisible whitespace |
| Output is a moving, coloured thing | Output is grey text in a terminal window |
| Something to show off in 20 minutes | Something to show off in several weeks |
| Syntax errors are structurally impossible | One missing colon stops everything |

A kid who was building playable games last month is now printing \`Hello, world\` and getting it wrong. They do not experience that as "the tool changed." They experience it as "I got worse at coding," and a meaningful number quietly conclude they are not a coding person. Python's real advantages, readability, libraries, a path into data and AI, show up around hour 20 to 40. Many kids never get there.

## Why HTML, CSS and JavaScript is usually the better bridge

1. **The browser is the runtime.** No install, no environment, no version conflicts. The wall that stops beginners before line one is simply absent.
2. **It fails gracefully.** A malformed HTML tag renders imperfectly instead of refusing to run. Partial correctness produces partial results, which is exactly what block coding trained them to expect.
3. **Feedback stays visual and fast.** Change a colour, save, refresh, see it. That loop is the thing they liked about Scratch, preserved.
4. **The output is a real artifact.** A page. A game with buttons and images. Not a console.
5. **The entire web is a worked example.** View Source and Inspect work on every site they already use. No other beginner language has millions of readable examples one right-click away.
6. **It is genuinely real code.** Brackets, quotes, semicolons, functions, conditionals, loops, event handlers. A kid who learns what a function and a loop are in JavaScript has learned them once, for good. Python later becomes syntax reskinning rather than a fresh start.

Two honest caveats. JavaScript has real weirdness, \`==\` versus \`===\`, type coercion, asynchronous code, that bites eventually. And HTML and CSS alone are markup and styling, not programming; the programming starts at JavaScript. Some kids build a good-looking page and stall there. Fine outcome, but do not mistake it for learning to program.

## The gap nobody serves well: ages 9 to 13 who want real typed code

This is worth stating plainly, because it explains why your search returned only listicles.

[Codecademy](https://www.codecademy.com/)'s [Terms of Service](https://www.codecademy.com/terms), §1.A, states: "You must be 16 years or older to use the Services." [freeCodeCamp](https://www.freecodecamp.org/) is nominally 13+ and is built for adult career changers. [Khan Academy](https://www.khanacademy.org/)'s computer science content is free and gentle, but it runs on legacy ProcessingJS and is visibly aging.

So the best-known platforms for real typed code are age-gated or aimed above exactly the children who just outgrew Scratch. That is a structural gap, not an oversight.

One more note: if you find a 2023 or 2024 article recommending Juni Learning, it is closed. Juni wound down its tutoring business in September 2025, a California WARN notice covering 121 employees, and consolidated onto its test-prep spinout, Acely. Do not sign up. [What happened to Juni Learning](/guide/what-happened-to-juni-learning) has the detail, and where families went next.

## Decision table: pick by your kid's actual signals

Start here: **Can they read fluently?** No → stay in blocks. Yes → **do they want to keep making games, specifically?** Yes → typed code inside a game, or making browser games and changing their code. No → **do they want people to see the thing?** Yes → the web path. No → puzzle-and-logic path.

| Your kid | Best next step | Where to go |
|---|---|---|
| Under 8, or still reading slowly | Stay in blocks; add harder projects | [codeSpark](https://www.beginlearning.com/codespark/pdp) (word-free, now sold through Begin), [Kodable](https://www.kodable.com/parents) (paid for families, US$119.99/yr) |
| 8–12, loved making **games** and wants to keep making games | Typed Python or JavaScript inside a game world, or browser games they make and then change line by line | [CodeCombat](https://codecombat.com/): freemium, roughly 9+, where typed code moves the character; for making the games themselves, see the disclosure below |
| 8–12, obsessed with **Minecraft or Roblox** | Modding path, the motivation is already there | [Tynker](https://www.tynker.com/) (US$15 a month billed yearly, or US$468 once, up to 3 children) |
| 9–13, loved the "look what I made" part; wants something others can open | HTML, CSS, JavaScript in a browser | Any browser-based web editor; see the disclosure below |
| 9–13, loved the **puzzles and logic**, not the art | Structured typed-code puzzles | [CodeMonkey](https://www.codemonkey.com/) (US$8/mo individual, US$13/mo family, K–8), [CodeCombat](https://codecombat.com/) |
| 10+, more curious about **AI** than about code | AI literacy alongside coding | [CodeAI](https://code.org/): this is Code.org, which rebranded in June 2026 and shifted emphasis toward AI literacy; free |
| 11–13, asking for **Python by name** | Python, but inside something with visible output | [CodeCombat](https://codecombat.com/)'s Python path first; a beginner Python sequence second. Note Codecademy's 16+ age gate |
| 13–15, self-directed, reads well | Real adult-track courses | [Codecademy](https://www.codecademy.com/) (free Basic, Plus from US$14.99 a month billed yearly, and check the 16+ term), [freeCodeCamp](https://www.freecodecamp.org/) |
| 15–18, wants a portfolio or a job someday | Full certification tracks | [freeCodeCamp](https://www.freecodecamp.org/), free, with real projects |

## What the first three months actually look like

Tell your kid this in advance, because it prevents most quitting:

**Their first typed project will be worse than their last Scratch project.** A game with sound, scoring and three levels becomes a page with a button that changes colour. That is not a drop in skill. It is the cost of moving from a tool that hid the machinery to one that shows it.

- **Weeks 1–2.** Typing pain, punctuation errors, "it just doesn't work." Sit nearby. Do not type for them; read errors aloud with them.
- **Weeks 3–6.** They stop fearing error messages and start reading them. That is the real milestone, more than any project.
- **Months 2–3.** They modify examples instead of following instructions, and ask for features nobody assigned. That is when it has taken.

Two or three hours a week is plenty. A kid who does 30 minutes four times a week will pass a kid who does one heroic Saturday.

---

## Disclosure: what we built, and who it is not for

We make **CodeIt** (codeitlearn.com), so treat this section as an ad and judge it accordingly.

CodeIt is a browser-based studio where kids build websites, games and quizzes by describing them, then change them by moving things and picking colours, and can open a tab that shows what the project is made of and links to a lesson for each idea in it. It also has AI-assisted project generation where the result stays editable instead of becoming a locked AI result. The loop is: make something, play it, change it, see what it is made of, and publish it. Built for ages 8 to 14. A learner aged 13 or over opens their own account; for anyone younger a parent or guardian confirms their email and creates a private managed profile, which CodeIt supports from age 5. The free plan does not expire, needs no card, and includes ten assisted project builds a month with one managed learner profile under a parent view. A paid family plan is available at CA$12 a month and can be cancelled at any time.

Two things we will not blur:

- **Our structured lesson sequence is Python, not web.** It is 31 beginner lessons, [starting with print](/lesson/1), then variables, strings, conditionals, loops, lists and functions. The HTML/CSS/JS side is learn-by-editing-your-own-project, not a graded course. If you want a sequenced web curriculum with lessons and checkpoints, we do not have one.
- **Under-13 managed profiles cannot publish publicly.** Sharing happens inside the parent-managed account. If your child's main motivation is a public link, wait until 13 or choose something else.

**CodeIt is not for you if:** your kid wants Minecraft or Roblox mods (go to Tynker), would rather learn by playing a game than make one (go to CodeCombat), cannot read yet (go to codeSpark), wants deep Python (go to Codecademy at 16+, or CodeCombat now), needs offline access, or you are buying for a whole school or district: there is no rostering, gradebook or district plan. A single teacher can run a free class, with children joining on a class code and a first name.

---

## Common questions

**Is Scratch too babyish for a 12-year-old?**
Usually not. Scratch officially covers 8 to 16, and advanced projects involve cloning, lists, custom blocks and real algorithmic thinking. Social embarrassment is a legitimate reason to move on, but it is a social reason, not an educational one.

**Should we skip straight to Python because it is what schools use?**
Only if your child is around 12 or older and wants it. Younger than that, setup friction and text-only output cause more quitting than the language is worth. The concepts transfer either way. A loop is a loop.

**Is HTML actually coding?**
HTML and CSS are markup and styling. JavaScript is programming. The web path works as a bridge because it starts with the forgiving parts and adds real programming gradually.

**How long before they can build something real?**
On the web path, a simple real page in session one and something worth showing someone in two to three weeks. On the Python path, four to eight weeks before output stops being terminal text.

**What if they quit after two weeks?**
Common and usually recoverable. The cause is normally the visible-reward drop described above. Go back to a project they picked, make it smaller, and let them modify working code rather than start from a blank file.

---

*Last verified: 15 November 2026, and CodeMonkey's prices again on 25 November 2026. Competitor pricing, age ratings and terms change often, confirm on the vendor's own site before paying.*

## Try the translation, not just the theory

CodeIt's studio has a starter written for exactly this crossing: **Cat and mouse chase**, a game where every important line of real JavaScript carries a comment naming the Scratch block it replaces, "forever" becomes the animation loop, "when key pressed" becomes an event listener, "go to random position" becomes two lines of Math.random(). Your kid plays it first, then opens the code and finds a language they already half-speak.

[Open Cat and mouse chase in the studio](/builder?start=cat-chase), it loads instantly, free, no account needed.
`,
  },
  {
    slug: "cs-education-week-coding-hour",
    relatedLessons: [1, 2],
    // Title rewritten 26 November 2026, eleven days before CS Education Week.
    // Search Console, 28 days: shown for "csforall hour of code" at 7.9 and
    // "cs for all hour of code" at 9.7, never for "hour of code" itself,
    // because the title never said it. Teachers still search for the Hour of
    // Code by that name although CodeAI renamed it the Hour of AI. The title
    // says "alternative" because CodeIt is not an official activity.
    title: "Hour of Code 2026 Alternative: One Class, No Student Logins",
    description: "CS Education Week is 7 to 11 December 2026. One free class period on school Chromebooks: no student emails or passwords, and each child makes a game and changes its code. Plus the official Hour of AI catalog.",
    h1: "A coding hour for CS Education Week, with no student logins",
    lastVerified: "2026-12-02",
    targetQueries: [
      "hour of code 2026",
      "hour of code 2026 activities",
      "hour of code alternative",
      "hour of code activity no login",
      "hour of code activities chromebook",
      "cs education week activity ideas",
      "hour of ai activities for kids",
      "one hour coding lesson for kids",
      "coding lesson no student accounts"
    ],
    markdown: `**Short answer:** if you want an official activity for Computer Science Education Week, start at the [Hour of AI activity catalog](https://hourofai.org/en-US/activities), run by CodeAI and its partners. CodeAI is the organisation that used to be called Code.org. The catalog is free, and the Hour of Code activities are listed there too. If what you need is one class period where every child makes a game and then changes it in code, on school Chromebooks, with no student emails and no passwords to hand out, that is what the CodeIt class below is for.

CodeIt is not an official Hour of Code or Hour of AI activity and is not affiliated with CodeAI or CSforALL. The Hour of AI site says its window for activity submissions is closed. This page is published by CodeIt, so weigh it accordingly.

## When CS Education Week 2026 is

The Hour of AI site gives CS Education Week as 7 to 11 December 2026 (checked again on 26 November), and new activities launched there on 16 November. Activities there are free and, in its words, "available year-round", so nothing stops you running an hour in January.

## Hour of Code 2026 activities, by age

The [official catalog](https://hourofai.org/en-US/activities) now holds both kinds: classic coding activities under [Hour of Code](https://hourofai.org/en-US/activities?cat=hour-of-code), and activities about AI under Hour of AI, each a filter at the top of the catalog. A few from each, with the makers and ages the catalog gives, read on 2 December 2026:

**Hour of Code, writing code**

- **Hello World** by CodeAI, ages 6 to 18.
- **Make a Flappy game** by CodeAI, ages 6 to 18.
- **Minecraft Hour of Code** by Mojang, Microsoft and CodeAI, ages 6 to 18.
- **Spreading Kindness with Scratch and Gitanjali Rao** by the Scratch Foundation, ages 6 to 18.
- **Acceleration City** by Carnegie Mellon Robotics Academy, ages 6 to 12.
- **Creative Coding in Python** by imagi, ages 6 to 12.
- **Long Live Wakanda** by Microsoft, ages 13 to 18.

**Hour of AI, learning how AI works**

- **Machines All Around Us** by Day of AI, ages 8 and under.
- **Field Agent** by Minecraft Education, ages 9 to 12.
- **AI Quests** by Google, ages 9 to 18.
- **AI HackStack: Cybersecurity Mystery** by CodeCombat, ages 9 to 18.

The catalog filters by age, programming language, length and classroom technology, which is the quickest way to find one that fits your room.

## Why the login is usually the hard part

Most of a lost coding hour goes on accounts. Thirty children typing an email they do not remember, a password policy, an age screen, a consent form for a site the school has not reviewed. By the time the last child is in, the first has finished.

A CodeIt class has none of that. You sign in with your own account and make a class. The class code appears on the projector in letters the back row can read. Children open codeitlearn.com/join, type the code and a first name, and they are in. There is no email, no password and no age screen, and the class account holds no email address, no date of birth and no surname.

The site needs one address allowed on the school network: codeitlearn.com. The lessons, the Python editor and the games all come from there, with no plug-ins and nothing to install. The [schools page](/schools) answers the rest of what an IT reviewer usually asks.

## The hour, minute by minute

The [first lesson plan](/teach/plans/numbers) is written for 45 minutes and read aloud. It stretches to an hour with more time on the projector.

1. **Minute 0, the code on the board.** Children join with the class code and a first name. Five minutes, no accounts.
2. **Minute 5, say a game.** On the board: "a rocket that dodges comets and goes really fast". Everyone types it, or their own version, and presses Build it. By minute ten every child has a game playing.
3. **Minute 12, the projector fills.** Each game a child publishes becomes a tile on the projector. Press one and it plays on the big screen.
4. **Minute 15, the power.** Everyone opens Numbers. The game keeps its speed in a box called speed, and the child changes the number in that line of code, runs it, and changes it again. The check is writing it themselves with the highlight gone.
5. **Minute 30, build with it.** Back to Build with the power switched on. Each child asks for a new game that uses it, and publishes it.
6. **Minute 40, show two.** Press two tiles. Ask each child what they changed. The sentence they say back is the assessment.

There are [twelve plans](/teach/plans), one per idea: numbers, words, looks, lives, score, winning, if-then, loops, timers, sound, levels and a boss. Any of them works as a single hour.

## Where the AI fits, said plainly

The first version of each game is built by AI from the sentence the child types. That makes this a coding hour that starts from an AI result, not a lesson about how AI models work. If your school wants AI literacy itself, the Hour of AI catalog is the better choice.

What the hour does show is the difference between a child who got a result from AI and a child who can open that result, find the line that matters and change it on purpose. What goes to the AI provider is the sentence and the game's own code, with no name and no identifier for the child. Each child has ten AI builds a month on the free plan, and one plan uses two of them. The Python lessons and the [Python playground](/playground) use no AI at all.

## What it does not do

- No rostering, no LMS integration, no gradebook and no standards alignment. It is one teacher, one class code.
- No offline mode. Every child needs a working connection.
- The structured lessons are in Python. The games are HTML, CSS and JavaScript, changed one line at a time, not a web course.
- It needs children who can read a short sentence and type it. For pre-readers, an unplugged activity from the Hour of AI catalog is a better hour.

## Other good options for the same hour

- **[Hour of AI activities](https://hourofai.org/en-US/activities)**: the official catalog, free, for every age, including Hour of Code activities and activities that need no device.
- **[Scratch](https://scratch.mit.edu/)**: free, block-based, and the strongest open-ended option for ages 8 to 16. Teacher accounts can create student accounts without student emails.
- **[CodeHS](https://help.codehs.com/en/articles/4612859-hour-of-code-and-hour-of-ai-resources)**: publishes its own Hour of Code and Hour of AI resources.

## Common questions

**When is Hour of Code 2026?** During CS Education Week, 7 to 11 December 2026, by the Hour of AI site. The activities stay available all year, so an hour in January counts just as much.

**Is the Hour of Code still happening?** Yes, under a new name. CodeAI, the organisation that used to be Code.org, now runs it as the Hour of AI, and the classic Hour of Code activities are still in the same catalog under their own filter.

**Does it cost anything?** No. Classes are free, and there is no school or district plan to buy.

**Do I need to know how to code?** No. The plan tells you what to say at each minute, and the power walks each child through its one line.

**Do class games go public?** No. A published class game reaches the class projector and is kept out of the public gallery.

**What do I need on the day?** A projector, a device per child or per pair, and codeitlearn.com allowed on the network. Try it on one Chromebook the day before.

*Last verified: 15 November 2026 against hourofai.org and CodeIt's own class and lesson plan code. The week's dates checked again on 26 November 2026, and the catalog activities on 2 December 2026.*`,
  },
];

export { GUIDES_A };
