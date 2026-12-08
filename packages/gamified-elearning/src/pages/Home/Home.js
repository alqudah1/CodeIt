import { useEffect, useMemo, useRef, useState } from "react";
import { relatedGuides } from '../../data/relatedGuides';
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../config/api";
import Header from "../Header/Header";
import BrandLogo from "../../components/BrandLogo/BrandLogo";
import { looksLikeGame } from '../Build/recipeLocal';
import { namedGame } from '../Build/gameWords';
import { useSEO } from "../../hooks/useSEO";
import { trackEvent } from "../../utils/trackEvent";
import HomePilotSignup from "./HomePilotSignup";
import { usePublicPlan } from "../../hooks/usePublicPlan";
import { HOME_PICKS } from "../Builder/starterGames";
import { conceptsIn } from "../Builder/codeConcepts";
import Icon from "../../components/Icon/Icon";
import { CURRENCY_SYMBOL } from "../../config/pricing";
import { AGE_RANGE } from "../../config/company";
import YourShelf from "./YourShelf";
import MemberHome from "./MemberHome";
import RecentProjects from "./RecentProjects";
import FounderNote from "./FounderNote";
import Evidence from "./Evidence";
import TryPython from "./TryPython";
import LiveFrame from "./LiveFrame";
import AvatarInGame from "./AvatarInGame";
import { listProjects, migrateLegacyDraft } from "../../utils/projectShelf";
import { nextGuestLesson } from "../../utils/guestLessons";
import { STAGES } from "../Lessons/lessonStages";
import { PICKS } from "../Build/picks";
import "../../ds/ds.css";
import "./Home.css";
import "./HomeStudio.css";

// Three sentences a child would say. Each one becomes a game on /build.
const SAY_IDEAS = [
  "a ship that shoots asteroids and they get faster",
  "a bunny that catches carrots at night",
  "a cat that dodges bombs in the ocean",
];

// A three-panel mock of a project called "Mission Control Quiz" used to cycle
// here, beside a picture of a laptop. It was a drawing of the product, and the
// hero column it filled now holds the product itself: a real editor running
// real Python in the visitor's own browser. You draw a picture of the thing
// when you cannot show the thing.


const POPULAR_LESSONS = [
  [1, "Your first Python program"],
  [2, "Variables and stored information"],
  [4, "Making decisions with if statements"],
  [6, "Repeating ideas with loops"],
];
const HOME_VIEW_SESSION_KEY = "codeit_homepage_view_recorded";
export const CAME_FROM_GAME_KEY = "codeit.came.from.game";

export default function Home() {
  const plan = usePublicPlan();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const ideaInputRef = useRef(null);
  // A guest who finished lessons on this device is not starting their first
  // one. Read after the page is drawn, so what a crawler and a new visitor
  // get is unchanged.
  const [carryOn, setCarryOn] = useState(null);
  useEffect(() => { setCarryOn(nextGuestLesson(STAGES[STAGES.length - 1].to)); }, []);
  const [heroIdea, setHeroIdea] = useState("");
  const kidIdeaRef = useRef(null);
  // A child who arrived by playing a friend's game (PublicProject marks this
  // browser) and has not made anything yet came for a game, not for a Python
  // lesson pitched to their parent. They get the game door first.
  const [fromGame] = useState(() => { try { return localStorage.getItem(CAME_FROM_GAME_KEY) === "1"; } catch { return false; } });
  const [latestProject, setLatestProject] = useState(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(HOME_VIEW_SESSION_KEY) === "yes") return;
      sessionStorage.setItem(HOME_VIEW_SESSION_KEY, "yes");
      void trackEvent("homepage_view", null, token);
    } catch (_) {
      // Measurement must never interrupt the homepage.
    }
  }, [token]);

  useEffect(() => {
    if (!user || !token) {
      setLatestProject(null);
      return undefined;
    }

    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/builder/projects`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success && data.projects?.length) setLatestProject(data.projects[0]);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [user, token]);

  // What this child has already made, on this device. Read once on mount: a
  // returning child should see their own work before they see anything we have
  // to say about ourselves.
  const [shelf, setShelf] = useState([]);

  // The first game on the shelf, read for real. Three concepts is what fits on
  // a phone without the section becoming a wall; the reader returns them in the
  // order they appear in CONCEPTS, which runs simple to less simple.
  const firstGame = HOME_PICKS[0];
  const insideFirstGame = useMemo(
    () => (firstGame ? conceptsIn(firstGame.html || firstGame.code).slice(0, 3) : []),
    [firstGame]
  );
  useEffect(() => {
    try {
      migrateLegacyDraft(window.localStorage);
      setShelf(listProjects(window.localStorage));
    } catch {
      // No storage (private window, locked-down device). The picker below still
      // works; there is simply nothing to carry on with.
      setShelf([]);
    }
  }, []);

  const startHeroIdea = (event, inputRef = ideaInputRef, source = "hero-idea") => {
    event.preventDefault();
    const idea = heroIdea.trim();
    if (!idea) {
      inputRef.current?.focus();
      return;
    }
    trackEvent("landing_cta_click", source);
    // A game idea goes to the instant builder, where it is playing two seconds
    // later. A website, a quiz, or a game with rules of its own (tic tac toe,
    // chess) goes to the full studio, which starts building at once: the
    // button said "Build it", so it should not need pressing twice.
    const named = namedGame(idea);
    //
    // The instant builder used to be reserved for a sentence with a game word
    // in it ("shoot", "catch", "jump"). A small child types "minecraft" or "a
    // dragon that eats pizza", and was sent to the full studio: a minute's
    // wait and a workshop of tabs and steps, for somebody who wanted to see a
    // game (8 December 2026, after watching a seven-year-old with a phone).
    // Every game idea goes to the instant builder now; from there "have the
    // studio write it from scratch" is one press for anyone who wants more.
    const instant = !(named && !named.kind) && looksLikeGame(idea);
    navigate(instant ? `/build?prompt=${encodeURIComponent(idea)}` : `/builder?prompt=${encodeURIComponent(idea)}&go=1`);
  };

  useSEO({
    canonical: "/",
  });

  // ── A session is not a visitor ────────────────────────────────────────────
  // "Welcome back, David" above a sales headline was a state bug: a signed-in
  // learner being shown marketing written for their parent. If there is a
  // session, the page is their shelf (MemberHome), not the pitch.
  if (user) {
    return <MemberHome user={user} token={token} shelf={shelf} latestProject={latestProject} />;
  }

  return (
    <>
      <Header />
      <div className="studio-home">
        <main>
          {fromGame && !shelf.length && (
            <section className="studio-kid-door" aria-labelledby="studio-kid-title">
              <h2 id="studio-kid-title">Make a game like that one.</h2>
              <p>Say what happens in it. It is playing in a few seconds, and you can change anything.</p>
              <form className="say ci-blk ci-blk--ink" onSubmit={(event) => startHeroIdea(event, kidIdeaRef, "kid-door")}>
                <label htmlFor="studio-kid-idea" className="say__label">What is your game?</label>
                <div className="say__row">
                  <input
                    ref={kidIdeaRef}
                    id="studio-kid-idea"
                    value={heroIdea}
                    onChange={(event) => setHeroIdea(event.target.value)}
                    placeholder="a cat that dodges bombs in the ocean"
                    maxLength={240}
                    autoComplete="off"
                  />
                  <button type="submit" className="ci-btn">
                    Make it <span aria-hidden="true">→</span>
                  </button>
                </div>
                <div className="say__chips" aria-label="Try one of these">
                  {SAY_IDEAS.map((idea) => (
                    <button type="button" key={idea} className="ci-chip" onClick={() => { setHeroIdea(idea); kidIdeaRef.current?.focus(); }}>{idea}</button>
                  ))}
                </div>
                <p className="say__fine">No account needed to make one.</p>
              </form>
            </section>
          )}
          <section className="studio-hero" aria-labelledby="studio-title">
            <div className="studio-hero__copy">
              {/* "Coding for ages 5 to 18" sat here. A number in the hero is a
                  label, and this one was wrong: /press says a pre-reading child
                  should use a different product. The range now lives once,
                  lower down, in plain words, and in the schema and meta where
                  machines read it. */}
              <p className="studio-kicker">Coding for {AGE_RANGE.short}, in the browser</p>
              {/* A returning child does not need the pitch. They have already
                  bought it. They made something. On a phone this headline is
                  350px tall, which pushed their own work off the first screen,
                  so when there is work to come back to it steps aside.

                  Search engines and first-time visitors still get the full
                  heading: the shelf only fills from this device's storage, so
                  a crawler never has one. */}
              {shelf.length ? (
                <h1 id="studio-title" className="studio-hero__title--compact">
                  Welcome back. Your work is right here.
                </h1>
              ) : (
                /* The game box leads (the owner's decision, 7 December 2026,
                   after the case study: "the input is the first thing on
                   every entry page"). For months this headline was "Write
                   your first Python program", with the builder second, introduced
                   as an optional extra, on the reasoning that a
                   parent worried about AI should meet the lessons first. A
                   child who arrives here wants to make something, and the
                   product's one moment is their sentence becoming a game.
                   The second line carries what that worry needs to hear: the
                   code is open and theirs to change. The Python lessons are
                   the next section down, with the editor running on the
                   page, and they still open with no account and no AI. */
                <h1 id="studio-title">
                  Say a game. Get a game.
                  <span>Then open the code and make it yours.</span>
                </h1>
              )}
              <YourShelf
                projects={shelf}
                onOpen={() => trackEvent("landing_cta_click", "shelf")}
              />

              {/* A boxed sentence, "No AI in the lessons or the playground.
                  Your child types the code, and Python answers", sat here. It
                  was the headline again with a border drawn around it: the
                  same idea three times, stacked, before a single button. One
                  claim. The headline is it. */}

              {/* First visit: the box, on the first screen, before anything
                  else can be pressed. Somebody with work on the shelf has the
                  shelf here instead and finds the box one section down. */}
              {!shelf.length && !fromGame && (
              <form className="say ci-blk ci-blk--ink" onSubmit={startHeroIdea}>
                <label htmlFor="studio-hero-idea" className="say__label">
                  What do you want to build?
                </label>
                <div className="say__row">
                  <input
                    ref={ideaInputRef}
                    id="studio-hero-idea"
                    value={heroIdea}
                    onChange={(event) => setHeroIdea(event.target.value)}
                    placeholder="a ship that shoots asteroids and they get faster"
                    maxLength={240}
                    autoComplete="off"
                  />
                  <button type="submit" className="ci-btn">
                    Build it <span aria-hidden="true">→</span>
                  </button>
                </div>
                {/* Pictures, not sentences: a small child taps one and the
                    game is on the next screen. The chips here used to fill
                    the box and wait for a second press nobody knew to make. */}
                <div className="say__picks" role="group" aria-label="Or tap a game">
                  <span className="say__or">Or tap one</span>
                  {PICKS.slice(0, 6).map((pick) => (
                    <Link key={pick.label} className="say__pick" to={`/build?prompt=${encodeURIComponent(pick.say)}`} onClick={() => trackEvent("landing_cta_click", "hero-idea")}>
                      <span aria-hidden="true">{pick.look}</span>
                      <b>{pick.label}</b>
                    </Link>
                  ))}
                </div>
                <p className="say__fine">No account to try it. Publishing asks for a first name and a class code or a parent.</p>
              </form>
              )}

              {shelf.length > 0 && <Evidence />}

              <div className="studio-hero__actions">
                {latestProject && (
                  <Link
                    to={`/builder?project=${encodeURIComponent(latestProject.id)}`}
                    className="studio-button studio-button--primary"
                    onClick={() => trackEvent("landing_cta_click", "member-resume-project", token)}
                  >
                    Continue {latestProject.title} <span aria-hidden="true">→</span>
                  </Link>
                )}
                {/* The lessons, one press from the first screen, as a quiet
                    link beside the box when the box leads and as the button
                    when there is a shelf above it. */}
                {!latestProject && (
                  <Link
                    to={carryOn ? `/lesson/${carryOn}` : "/lesson/1"}
                    className={shelf.length ? "studio-button studio-button--primary" : "studio-hero__textlink"}
                    data-cta={shelf.length ? (carryOn ? "hero-carry-on" : "hero-lesson-one") : "hero-python-link"}
                    onClick={() => trackEvent("landing_cta_click", carryOn ? "hero-carry-on" : "hero-lesson-one")}
                  >
                    {shelf.length
                      ? (carryOn ? `Carry on with Lesson ${carryOn}` : "Start your first Python lesson")
                      : (carryOn ? `Or carry on with Python: Lesson ${carryOn}` : "Or start with Python: Lesson 1, no account")}{" "}<span aria-hidden="true">→</span>
                  </Link>
                )}
                {shelf.length > 0 && (
                  <Link
                    to="/playground"
                    className="studio-hero__textlink"
                    data-cta="hero-playground"
                    onClick={() => trackEvent("landing_cta_click", "hero-playground")}
                  >
                    Explore Python templates
                  </Link>
                )}
              </div>
              {/* A row of pills reading "31 lessons · 21 projects · No account
                  needed" sat here. A number invites a comparison, and this is
                  a comparison we lose every time we invite it: Tynker publishes
                  thousands of activities and Code.org has a curriculum a school
                  district signs off on. "31" beside those reads as small, and
                  the parent reading it has no idea whether 31 is a lot. The
                  counts still live on /lessons and /press, where somebody has
                  asked. */}
            </div>

            {/* A returning child does not need the pitch panel. The headline
                already steps aside when there is work on the shelf; the demo
                beside it is the same pitch in pictures, and its three example
                buttons look exactly like the three buttons that start a real
                project — six near-identical taps, three of which only change a
                drawing. */}
            {/* The mock project panel that used to fill this column was a
                picture of the product. This is the product: a real editor, real
                Python, running in the visitor's own browser. A picture of a
                thing is what you show when you cannot show the thing. */}
            {/* Keep the live demonstration aligned with the Python introduction. */}
            <div className="studio-hero__visual">
              {/* A game, running. The Python editor
                  that stood here is the next section's centrepiece. */}
              {!shelf.length && firstGame && (
                <Link className="studio-hero__game" to={`/builder?start=${firstGame.id}`} onClick={() => trackEvent("landing_cta_click", "starter")} aria-label={`${firstGame.label}. Open it and change it`}>
                  <LiveFrame className="studio-hero__gameframe" code={firstGame.html || firstGame.code} title={`${firstGame.label}, running`} />
                  {/* Not "made from one sentence": this one is a starter, written by hand. */}
                  <span className="studio-hero__gamecap">{firstGame.label}, already running. <b>Open it and change it</b> <span aria-hidden="true">→</span></span>
                </Link>
              )}
              {/* Pixel used to stand here, bottom right, overlapping the code.
                  The child never sees this page; they land in the studio or a
                  lesson. This page is read by the adult deciding whether to let
                  them, and on that page a mascot is the product's clothes on
                  the wrong body. Pixel stays in the studio and the lessons,
                  where a nine-year-old is meant to feel invited. */}
            </div>
          </section>

          {/* ── The Python lessons, second, with the real editor ─────────────
              Lesson 1 and the playground open with no account and neither
              has any AI in it. That is what a parent can check, so it is said
              here in words and shown with a real editor running real Python
              in this page. */}
          {!shelf.length && (
            <section className="studio-python" aria-labelledby="studio-python-title">
              <div className="studio-python__copy">
                <p className="studio-kicker">The lessons: real Python</p>
                <h2 id="studio-python-title">Write your first Python program.</h2>
                <p>Run it. Make the message yours. Step-by-step lessons, each one typed by the learner, with no AI in the lessons or the playground.</p>
                <Evidence />
                <div className="studio-hero__actions">
                  <Link
                    to={carryOn ? `/lesson/${carryOn}` : "/lesson/1"}
                    className="studio-button studio-button--primary"
                    data-cta={carryOn ? "hero-carry-on" : "hero-lesson-one"}
                    onClick={() => trackEvent("landing_cta_click", carryOn ? "hero-carry-on" : "hero-lesson-one")}
                  >
                    {carryOn ? `Carry on with Lesson ${carryOn}` : "Start your first Python lesson"} <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    to="/playground"
                    className="studio-hero__textlink"
                    data-cta="hero-playground"
                    onClick={() => trackEvent("landing_cta_click", "hero-playground")}
                  >
                    Explore Python templates
                  </Link>
                </div>
              </div>
              <div className="studio-python__editor">
                <TryPython />
              </div>
            </section>
          )}

          <section className="studio-make" aria-labelledby="studio-make-title">
            <div className="studio-section-heading">
              <p className="studio-kicker">{shelf.length ? "Make another" : "No idea yet?"}</p>
              <h2 id="studio-make-title">{shelf.length ? "Say a game. Get a game." : "Start from a game. It opens now."}</h2>
              <p>{shelf.length
                ? "Type a sentence and a browser game is playing about two seconds later, with its code open underneath."
                : "Each of these is already running when it opens, with its code underneath. Change one thing and it is yours."}</p>
            </div>

            {/* The builder, on the page. It used to sit folded under "Or type
                your own idea", behind three starter cards: the thing the site
                does best was the one thing a visitor had to go looking for. */}
            {shelf.length > 0 && (
            <form className="say ci-blk ci-blk--ink" onSubmit={startHeroIdea}>
              <label htmlFor="studio-hero-idea" className="say__label">
                What do you want to build?
              </label>
              <div className="say__row">
                <input
                  ref={ideaInputRef}
                  id="studio-hero-idea"
                  value={heroIdea}
                  onChange={(event) => setHeroIdea(event.target.value)}
                  placeholder="a ship that shoots asteroids and they get faster"
                  maxLength={240}
                  autoComplete="off"
                />
                <button type="submit" className="ci-btn">
                  Build it <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="say__chips" aria-label="Try one of these">
                {SAY_IDEAS.map((idea) => (
                  <button type="button" key={idea} className="ci-chip" onClick={() => { setHeroIdea(idea); ideaInputRef.current?.focus(); }}>{idea}</button>
                ))}
              </div>
              <p className="say__fine">No account to try it. Publishing asks for a first name and a class code or a parent.</p>
            </form>
            )}

            {!shelf.length && <AvatarInGame />}
            <div className="pick">
              <p className="pick__ask" id="pick-ask">
                {shelf.length ? "Or start from a game" : "Or start from a game. It opens now."}
              </p>
              <ul className="pick__row" aria-labelledby="pick-ask">
                {HOME_PICKS.map((game) => (
                  <li key={game.id}>
                    <Link
                      className="pick__card"
                      to={`/builder?start=${game.id}`}
                      onClick={() => trackEvent("landing_cta_click", "starter")}
                    >
                      <span className="pick__emoji"><Icon name={game.icon} size={40} strokeWidth={1.5} /></span>
                      <span className="pick__label">{game.label}</span>
                      <span className="pick__blurb">{game.blurb}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>


          {/* Real projects, by real children, near the top. /explore is the
              most convincing thing CodeIt has and the home page linked it once,
              as a text link, next to the footer. */}
          <RecentProjects />

          {/* ── The claim, demonstrated rather than asserted ─────────────────
              Three lines above this section say "every colour, score and speed
              on the screen is a line you can find and change". A stranger has
              no reason to believe that, and until now the page offered nothing
              to check it against: a picture of a project, and a sentence.

              These rows are read out of the real starter file at render time by
              the same reader the studio uses, so the line numbers are the line
              numbers, and the snippets are what is in the file. Nothing here
              can drift into a claim: if the game changes, this changes with it,
              and homeCodeProof.test.js fails if a line stops matching. */}
          {insideFirstGame.length > 0 && (
            <section className="studio-inside" aria-labelledby="studio-inside-title">
              <div className="studio-inside__heading">
                <p className="studio-kicker">Nothing is hidden</p>
                <h2 id="studio-inside-title">Open “{firstGame.label}” and this is what is inside it.</h2>
                <p>This game uses JavaScript. The linked Python lessons explore the same ideas with different syntax.</p>
              </div>
              <ul className="studio-inside__rows">
                {insideFirstGame.map((concept) => (
                  <li key={concept.id}>
                    <code className="studio-inside__code">{concept.snippet}</code>
                    <span className="studio-inside__line">line {concept.line}</span>
                    <Link
                      className="studio-inside__lesson"
                      to={`/lesson/${concept.lessonId}`}
                      onClick={() => trackEvent("landing_cta_click", "hero-lessons")}
                    >
                      {concept.label} in Python, lesson {concept.lessonId}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link className="studio-inside__open" to={`/builder?start=${firstGame.id}`}>
                Open it and change a line
              </Link>
            </section>
          )}

          {/* ── Two claims, not four counts ───────────────────────────────
              This block carried "31 lessons" and "21 projects" beside CA$0 and
              None. The counts invite comparisons we lose. The other two are
              not counts, they are claims, and no competitor can match either.
              So the block says what the lessons are instead of how many, and
              keeps the two numbers that mean something. */}
          <section className="studio-cost" aria-labelledby="studio-cost-title">
            <div className="studio-cost__copy">
              <p className="studio-kicker">What it costs, and who it is for</p>
              <h2 id="studio-cost-title">Beginner Python, from <code>print()</code> to functions. Free, no account.</h2>
              <p>Nothing on this page asks for a card, an email, or a download. Open a lesson and it starts.</p>
              <p className="studio-cost__ages">{AGE_RANGE.statement}</p>
            </div>
            <dl className="studio-cost__facts">
              <div>
                <dt>Cost to start</dt>
                <dd>{CURRENCY_SYMBOL}0</dd>
              </div>
              <div>
                <dt>Things to install</dt>
                <dd>None</dd>
              </div>
            </dl>
          </section>


          {/* Three sections used to sit between here and the footer: a
              three-step "describe, build, learn" strip, a drawn browser window
              with an invented project.js in it, and four generic articles
              headed "What CodeIt delivers". Every one of them said the same
              thing as the sections above, at a larger size. Fewer sections and
              more room around each is what "expensive" is made of; more
              content is what "poster" is made of. */}
          <section id="family-pilot" className="studio-family" aria-labelledby="studio-family-title">
            <div className="studio-family__copy">
              <p className="studio-kicker">Progress parents can actually see</p>
              <h2 id="studio-family-title">Learning does not disappear when the screen closes.</h2>
              <p>CodeIt can send a parent-approved update when a student:</p>
              <ul>
                <li>finishes a lesson, exercise, quiz, or challenge;</li>
                <li>creates a new website or project;</li>
                <li>publishes something ready to share.</li>
              </ul>
              <small>Available from a student profile. Emails begin only after a parent confirms and chooses the updates they receive.</small>
              <div className="studio-family__setup">
                <div>
                  <strong>Setting up CodeIt for a child under 13?</strong>
                  <span>Create a free adult account, confirm your email, and make their private profile.</span>
                </div>
                <Link
                  to="/register?for=family"
                  onClick={() => trackEvent("parent_cta_click", "create-family-account")}
                >
                  Create a learner profile <span aria-hidden="true">→</span>
                </Link>
              </div>
              <HomePilotSignup />
              <Link
                to="/pricing"
                className="studio-family__cta"
                data-cta="family-pilot"
                onClick={() => trackEvent("parent_cta_click", "view-pricing")}
              >
                {plan.billingEnabled ? 'See the plans' : 'See full pilot details'} <span aria-hidden="true">→</span>
              </Link>
            </div>
            {/* A mock progress email about a child called Sam who published a
                project called "My Space Quiz" stood here. Neither exists. It
                was the only thing on the page that looked like evidence, and it
                was invented, which is the worst combination available.

                Real published projects now have their own section further up.
                An empty space is better than a fabricated child. */}
          </section>



          <section className="studio-final" aria-labelledby="studio-final-title">
            <div>
              <p className="studio-kicker">The CodeIt promise</p>
              {/* "Build it. Learn how it works. Make it yours. Share what you
                  created." sat under this headline, which is the same sentence
                  in different words, and the footer carried a third version of
                  it. Three of the same sentence on one page does not sound
                  confident; it sounds like a page trying to convince itself. */}
              <h2 id="studio-final-title">Start with an idea. Leave with something real.</h2>
            </div>
            <Link
              to="/build"
              className="studio-button studio-button--dark"
              data-cta="final-build"
              onClick={() => trackEvent("landing_cta_click", "final-build")}
            >
              {user ? "Keep building" : "Start building for free"} <span aria-hidden="true">→</span>
            </Link>
          </section>
          <FounderNote />
        </main>

        <footer className="studio-footer">
          <div className="studio-footer__top">
            <div className="studio-footer__brand">
              <BrandLogo className="studio-footer__logo" />
            </div>
            <div>
              <strong>Build</strong>
              <Link to="/builder">Studio</Link>
              <Link to="/explore">Play and remix projects</Link>
              <Link to="/playground">Python playground</Link>
              <Link to="/lessons">Beginner lessons</Link>
              <Link to="/learn-python-for-kids">Learn Python for kids</Link>
              <Link to="/python-games-for-kids">Python games for kids</Link>
            </div>

            <div>
              <strong>Learn</strong>
              {POPULAR_LESSONS.map(([id, title]) => <Link key={id} to={`/lesson/${id}`}>{title}</Link>)}
              {/* The guides this page points at, as its crawlable copy does. */}
              {relatedGuides('/').length > 0 && <strong className="studio-footer__more">Guides</strong>}
              {relatedGuides('/').map((guide) => <Link key={guide.href} to={guide.href}>{guide.label}</Link>)}
            </div>
            <div>
              <strong>About</strong>
              <Link to="/coding-for-kids">Coding for kids</Link>
              <Link to="/ai-website-builder-for-kids">AI website builder for kids</Link>
              <Link to="/blog">Guides and ideas</Link>
              <Link to="/pricing">Pricing</Link>
              <Link to="/pricing">{plan.billingEnabled ? 'CodeIt Plus' : 'Join the family pilot'}</Link>
              <Link to="/privacy">Privacy</Link>
            </div>
          </div>
          <div className="studio-footer__bottom">
            <span>© {new Date().getFullYear()} CodeIt</span>
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
