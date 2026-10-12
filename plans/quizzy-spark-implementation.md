# Quizzy Spark — Functional Strategy Quiz Implementation Plan

## 1. Goal and success criteria

Build a polished single-page React/Vite/Tailwind quiz website called **Quizzy Spark** from the current blank scaffold. The implementation must:

- Present a responsive navbar, editorial landing hero, and topic catalog.
- Make **Functional Strategy** the one playable topic and show several clearly disabled “coming soon” sample topics.
- Deliver one complete **100-question multiple-choice assessment** derived from the supplied lesson attachment (`a5f70c00-b802-4105-a6b1-8983254538a4`).
- Preserve the lesson’s source wording in answer choices and feedback excerpts exactly, including spelling mistakes, duplicated wording, punctuation oddities, incomplete sentences, and truncated phrases.
- Lock each first answer, show immediate correct/incorrect feedback with a verbatim supporting lesson excerpt, and count only first-pass answers in the assessment score.
- After question 100, run a separate review round containing each missed question once. Review answers provide immediate feedback but never modify the original score.
- Persist active and completed progress in `localStorage`; returning users can Resume, Start over, or view completed results.
- Feature an original chibi mascot named **Jen** across the catalog and quiz, with ambient walking and context-sensitive hover/click/answer reactions.
- Match the references’ visual language: near-black `#000000`, vivid orange `#FF5400`, blush `#F9E2E1`, warm cream `#F8EEE8`, oversized condensed display typography, thin hand-drawn line art, rounded full-screen framing, editorial spacing, and high-contrast flat color blocks.

## 2. Confirmed repository and source facts

- Stack: React 19, Vite 8, TypeScript 5.7, Tailwind CSS v4, no router or component library.
- Current source is blank except for the basic React mount and Tailwind import.
- The Vite development server is host-managed and must not be started manually.
- The lesson is a UTF-8 text file of roughly 1,664 lines / 22,000 words.
- The lesson contains repeated sections as well as intentionally malformed and truncated passages. Repetition must not be “fixed” in source excerpts, but the quiz prompts themselves should test 100 distinct facts rather than duplicate the same fact merely because it appears twice.
- The lesson has enough coverage for 100 unique questions across definitions, strategic relationships, integration, marketing, finance, operations, HR, policy, R&D, and logistics.

## 3. File and component architecture

Keep `src/App.tsx` as the composition and view-state boundary, then add narrowly scoped modules:

```text
content/
  functional-strategy-lesson.txt      # exact supplied lesson, normalized only to LF for auditability
scripts/
  validate-quiz-data.mjs              # validates count, IDs, answers, and verbatim excerpts
src/
  App.tsx
  index.css
  components/
    Navbar.tsx
    JenMascot.tsx
    Doodle.tsx
    TopicCard.tsx
    ProgressBar.tsx
    AnswerOption.tsx
    FeedbackPanel.tsx
    ResumeDialog.tsx
  screens/
    CatalogScreen.tsx
    QuizScreen.tsx
    ReviewIntroScreen.tsx
    ResultsScreen.tsx
  data/
    topics.ts
    functional-strategy.json
  hooks/
    useQuizSession.ts
  lib/
    quizSession.ts
  types/
    quiz.ts
```

Implementation notes:

- Do not add React Router. This is a compact, linear experience; `App.tsx` will render catalog, assessment, review intro/review, or results based on session state.
- Use semantic buttons and sections instead of making generic containers clickable.
- Use inline SVG components for Jen and decorative hand-drawn accents; do not add stock photography or an icon package.
- Export React components as default exports, matching repository instructions.

## 4. Quiz data model and source-integrity workflow

### 4.1 Runtime data shape

Store the 100 questions in `src/data/functional-strategy.json` so both the app and Node validation script can consume them without TypeScript transpilation:

```ts
type QuizChoice = {
  id: string;
  text: string;
};

type QuizQuestion = {
  id: string;                    // stable: fs-001 through fs-100
  section: string;               // display label based on lesson heading
  prompt: string;                // concise authored question; do not “quote-correct” source
  choices: [QuizChoice, QuizChoice, QuizChoice, QuizChoice];
  correctChoiceId: string;
  excerpt: string;               // exact contiguous lesson text, preserving errors/truncation
};
```

Rules:

- Every question has exactly four options and exactly one correct option.
- Correct choices use the source’s exact term or phrase. Distractors should also be drawn from lesson terminology wherever practical, not invented claims that could introduce ambiguity.
- `excerpt` must be a contiguous verbatim substring of the original lesson after only CRLF-to-LF normalization and optional removal of the file’s leading blank lines. Do not normalize apostrophes, spaces inside lines, punctuation, capitalization, or typos.
- Authored prompts may add question framing, but any source phrase placed in quotation marks must be copied exactly.
- Use stable question and choice IDs; never infer correctness from an array index or displayed letter.
- Keep option order fixed in the dataset so a resumed answer always maps to the same choice. Do not shuffle at runtime.
- Avoid two questions that test the same fact even where the lesson repeats that fact later.

### 4.2 Planned question distribution

Create exactly 100 questions with this coverage:

1. **Foundations, characteristics, importance, levels, and examples — 20**
   - Definitions, purpose, scope, tactical/action orientation, distinctive competence, grand-strategy implementation, major functional examples, multiple business units, generic business strategies.
2. **Strategic fit, development, integration, and managerial aspects — 15**
   - Vertical/horizontal fit, operational effectiveness, viable/unviable strategies, lead responsibility, coordination, strategic choice, policy development, internal consistency, organizational capability, trade-offs, linkages, timing.
3. **Marketing strategy and policies — 20**
   - Environment analysis, classifications, good strategy characteristics, marketing mix, communication, distribution, sales force, product/place/promotion/price, pricing orientation, research.
4. **Financial strategy and policies — 15**
   - Sources/usage/management of funds, internal/external sources, capital structure, budgeting, investment, NPV/IRR, dividend policy, leveraging posture, financial planning questions.
5. **Operations strategy and policies — 15**
   - Operations versus operational, top-down/bottom-up approaches, production policy, process choice, capacity, location, equipment/facilities, outsourcing, purchasing, organization of resources, coordination.
6. **HRM, industrial relations, R&D, logistics, and functional policy — 15**
   - Four-way HR approach, SWOT, organization/culture/people/systems, HR practices, HRM features, personnel/industrial management, recruitment, training/development, union-management, R&D and logistics policy.

### 4.3 Automated data checks

Add `scripts/validate-quiz-data.mjs` and a package script such as `validate:quiz`. It must fail with actionable output if:

- The dataset does not contain exactly 100 questions.
- Question IDs or choice IDs are missing or duplicated.
- A question does not have exactly four choices.
- `correctChoiceId` does not match exactly one choice.
- Any prompt, choice, or excerpt is empty.
- An excerpt cannot be found exactly in `content/functional-strategy-lesson.txt` after CRLF-to-LF normalization.
- Two prompts are identical.

The raw lesson is retained outside `src` solely for source auditing and is not imported into the client bundle.

## 5. Application state and quiz journey

### 5.1 Session shape

Use a versioned session model in `src/lib/quizSession.ts`:

```ts
type SavedAnswer = {
  choiceId: string;
  isCorrect: boolean;
};

type ReviewAnswer = {
  choiceId: string;
  isCorrect: boolean;
};

type QuizSession = {
  version: 1;
  topicId: "functional-strategy";
  phase: "assessment" | "review-intro" | "review" | "results";
  currentIndex: number;
  feedbackOpen: boolean;
  answers: Record<string, SavedAnswer>;
  missedQuestionIds: string[];
  reviewIndex: number;
  reviewAnswers: Record<string, ReviewAnswer>;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
};
```

Use localStorage key `quizzy-spark:functional-strategy:v1`.

Loading behavior:

- Parse inside `try/catch` and validate required fields/ranges before using data.
- If data is corrupt or from an unsupported version, ignore it safely and offer a fresh start rather than crashing.
- Persist after every accepted answer, every Continue transition, phase change, and explicit Start over.
- Strict Mode must not cause duplicated progress writes or advancement.

### 5.2 Catalog entry behavior

- First visit: Functional Strategy card CTA is **Start quiz**.
- Incomplete saved session: clicking the card/CTA opens a focused Resume dialog with **Resume** and **Start over**.
- Completed session: card offers **View results** and a secondary **Retake** action.
- Start over requires one confirmation inside the dialog because it destroys saved progress.
- Coming-soon cards are visibly unavailable, have no fake navigation, and communicate “Coming soon” to assistive technologies.

### 5.3 Assessment phase

For each of 100 questions:

1. Display topic, section, `Question N of 100`, progress bar, prompt, four answer options, and Jen.
2. Hover/focus on an unlocked option puts Jen in a curious/considering pose without revealing correctness.
3. First click/keyboard selection is final for that question. Immediately:
   - Save the choice and `isCorrect`.
   - Add an incorrect question ID once to `missedQuestionIds`.
   - Disable all options and reveal correct/incorrect styling.
   - Show the verbatim lesson excerpt in the feedback panel.
   - Switch Jen to a celebratory or supportive reaction.
4. The user advances only with **Continue**; answer options cannot advance on a second click.
5. Restoring a session with `feedbackOpen: true` restores the locked option and open feedback exactly.
6. On question 100 Continue:
   - If there are misses, move to the review-intro screen.
   - If all answers are correct, move directly to results.

Do not provide previous-question navigation: first answers are locked and the intended experience is a sequential assessment rather than an editable form.

### 5.4 Review round

- Intro clearly states the first-pass score and number of missed questions and explains that review will not change the assessment score.
- Review queue is the stable `missedQuestionIds` order from the assessment.
- Each missed question appears exactly once in review.
- Review answer behavior mirrors assessment feedback, but writes only to `reviewAnswers` and never to `answers` or the score.
- Review progress reads `Review N of M` and uses a review-specific progress treatment.
- Completing the queue writes `completedAt` and moves to results.
- If no questions were missed, skip this phase entirely.

### 5.5 Results

Show:

- First-pass score as `correct / 100` and percentage.
- A short performance message with non-punitive wording.
- Number of questions reviewed and number answered correctly during review.
- A simple visual score ring/bar using CSS/SVG, not a chart dependency.
- **Back to topics** and **Retake quiz** actions.
- Retake requires confirmation and clears only this topic’s stored session.

Scoring is always derived from the 100 saved first-pass answers rather than an independently incremented counter, preventing drift after resume.

## 6. Visual and interaction design

### 6.1 Global system

In `src/index.css`:

- Keep CSS imports first.
- Import public Google fonts directly: **Anton** for condensed editorial display headings and **DM Sans** for UI/body copy.
- Define CSS variables for:
  - `--ink: #000000`
  - `--orange: #FF5400`
  - `--blush: #F9E2E1`
  - `--cream: #F8EEE8`
  - white and semantic correct/support colors chosen to remain accessible against ink.
- Establish an outer orange/ink canvas and an inner rounded cream/blush application frame with a thin black border, echoing the full-screen framing reference.
- Use broad editorial whitespace, oversized fluid headings via `clamp()`, small uppercase metadata, pill buttons, thin borders, and slightly irregular inline SVG underlines/arcs.
- Avoid gradients, glassmorphism, generic dashboard cards, drop-shadow-heavy UI, and emoji.

### 6.2 Navbar and catalog

Navbar:

- Wordmark: “QUIZZY” in ink and “SPARK” in orange, plus a small hand-drawn spark glyph.
- Links/buttons: Topics anchor, How it works anchor, and a compact progress/status pill when a saved session exists.
- Mobile navbar stays uncluttered; secondary links may collapse while the wordmark and primary action remain visible.

Hero/catalog:

- Large stacked headline such as “BIG IDEAS. / QUICK SPARKS.” with orange emphasis and thin doodles.
- Brief supporting copy explaining immediate-feedback quizzes.
- Jen crosses or peeks through the hero composition without obscuring copy.
- Editorial asymmetric topic grid, not a uniform SaaS grid.
- Functional Strategy is the dominant orange/ink feature card with “100 questions,” “Immediate feedback,” and estimated format metadata.
- Sample disabled cards: Marketing Fundamentals, Financial Planning, Operations Management, Human Resource Strategy, and Business Policy. Label all as coming soon.

### 6.3 Quiz screen

- Keep the question content in a centered rounded panel within the framed viewport.
- Use a two-column desktop composition: primary question/answers and a narrower Jen/lesson-note rail. Stack on mobile with Jen reduced and moved below the prompt or beside feedback.
- Answer states:
  - Default: cream/blush, thin ink border.
  - Hover/focus: orange edge or offset hand-drawn mark; no correctness cue.
  - Selected correct: high-contrast positive treatment with explicit “Correct” text/icon drawn in SVG.
  - Selected incorrect: orange/ink treatment with explicit “Not quite”; also mark the correct option after lock.
- Never rely on color alone for status.
- Feedback panel enters below/alongside choices without shifting controls offscreen unpredictably; Continue remains obvious.

### 6.4 Jen mascot

Create Jen as an original inline SVG React component with reusable props:

```ts
type JenMood = "walking" | "idle" | "curious" | "celebrate" | "supportive" | "wave";
type JenSize = "sm" | "md" | "lg";
```

Visual direction:

- Chibi proportions: large head, compact body, simple expressive eyes/brows, orange outfit accents, black line art, blush details.
- Use the same SVG anatomy across moods; change arms, mouth, eyebrows, small motion marks, and transforms rather than loading unrelated images.
- Catalog: walking loop across a bounded hero path and a wave reaction on click.
- Quiz option hover/focus: curious gaze toward options.
- Correct answer: small jump/spark celebration.
- Incorrect answer: encouraging/supportive pose, never shaming.
- Mascot click: brief wave/surprised reaction, then return to the state dictated by quiz context.
- Decorative mascot instances use `aria-hidden`; the interactive instance is a labeled button with an accessible description.
- Under `prefers-reduced-motion: reduce`, remove walking/jump transforms and show static poses while preserving state changes.

## 7. Responsive, accessibility, and resilience requirements

- Support practical widths from 320px mobile through large desktop without horizontal scrolling.
- Keep tap targets at least 44px, visible focus rings, logical tab order, and correct button disabled states.
- Use `aria-live="polite"` for answer feedback and progress changes; do not steal focus on every state update.
- After Continue, move focus to the new question heading. When opening Resume/Start-over dialogs, trap focus and restore it on close; Escape closes nondestructive dialog states.
- Provide meaningful heading hierarchy and `<main>`, `<nav>`, `<section>`, and `<ol>`/button semantics where appropriate.
- Use text labels alongside all status icons and progress visuals.
- Prevent double submissions by rejecting answer events once a question has a saved answer.
- Guard against missing question IDs in old/corrupt sessions by rebuilding missed/review queues from valid dataset IDs or offering a fresh start.
- Ensure long verbatim excerpts and malformed long source lines wrap safely with `overflow-wrap` and never expand the viewport.

## 8. Verification strategy

Because this is a broad new feature, run focused data validation followed by full project checks (without starting another dev server):

1. Run the quiz-data validator and fix every count, ID, answer-reference, duplicate-prompt, and verbatim-excerpt failure.
2. Run the repository formatter through its prescribed script (`pnpm format` or `.figma/make/format` if that wrapper is the established project entry point at implementation time), then inspect the diff to ensure the raw lesson/dataset wording was not reformatted or altered.
3. Run `pnpm build` to verify TypeScript, JSX, Tailwind, and production bundling.
4. Manually exercise the host-managed preview at desktop and mobile widths:
   - Fresh start and first answer.
   - Correct and incorrect immediate feedback.
   - Options remain locked after selection.
   - Reload before answering, after answering with feedback open, midway through assessment, during review, and on results.
   - Resume and Start over paths.
   - Perfect-score path skips review.
   - Missed questions appear once in review and review does not alter score.
   - Completed result can be revisited and retaken.
   - Jen hover, click, correct, incorrect, and reduced-motion states.
   - Keyboard-only navigation, dialog focus, focus indicators, and feedback announcements.
5. Confirm there are exactly 100 first-pass prompts, all sections are represented according to the distribution, and excerpts visibly retain known source issues such as truncated/incomplete wording rather than silently correcting them.

## 9. Acceptance checklist

Implementation is complete when:

- The blank scaffold has become a cohesive Quizzy Spark catalog and quiz journey matching the supplied references.
- Functional Strategy contains exactly 100 distinct, valid multiple-choice questions.
- Every feedback excerpt passes exact-substring validation against the attached lesson source.
- The first response to each assessment question is immutable and is the only response affecting the score.
- All first-pass misses enter one separate review round; review performance is reported separately.
- Progress survives reloads and supports Resume, Start over, completed-result viewing, and Retake.
- Jen is visually consistent, present across key screens, and reacts to hover/click/answer states with reduced-motion support.
- The experience is responsive, keyboard accessible, free of emoji, and does not rely on color alone.
- Data validation and production build complete successfully, or any external/environmental blocker is reported accurately.

## 10. Deliberate non-goals

- No authentication, backend, cross-device sync, leaderboard, timer, sound, analytics, question randomization, or editable answer history.
- No playable quizzes for the coming-soon topic cards.
- No external mascot/image generation, photography, router, state library, animation library, icon package, or chart package.
