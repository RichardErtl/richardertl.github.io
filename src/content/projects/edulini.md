---
name: EDULINI
tagline: A learning platform for Austrian primary schools
summary: 'Engineering case study of a learning platform in alpha classroom use: privacy by design, offline resilience, an adaptive layout engine and realtime lessons.'
status: product
order: 3
technologies:
  - TypeScript
  - Next.js
  - PostgreSQL
  - Prisma
  - WebSockets
  - Docker
  - pnpm / Turborepo
  - Vitest
  - Playwright
  - Prometheus / Grafana
capabilities:
  - Privacy by design
  - Offline-resilient answers
  - Adaptive layout engine
  - Realtime lessons
  - Production monitoring
links:
  website: https://edulini.at/
social:
  kicker: Engineering case study
  subtitle: A learning platform for Austrian primary schools
  picture: /images/projects/edulini-written-division.webp
---

EDULINI is a learning platform for Austrian primary schools. I co-develop EDULINI in a two-person engineering team, sharing responsibility for architecture, product decisions and development. The platform is in alpha and already used in real lessons. Schools can apply to take part, and development follows the feedback teachers send from inside the app. The product itself is presented at [edulini.at](https://edulini.at/).

<figure class="wide">
<img src="/images/projects/edulini-written-division.webp" alt="The student app showing a written division, 3427 divided by 60, after checking. Correct digits are marked green and one corrected digit red." width="775" height="633" loading="lazy" />
<figcaption>Written division in the student app, after checking. The whole exercise fits the screen without scrolling.</figcaption>
</figure>

## System architecture

Teachers and children use two separate Next.js applications that share no user interface. They do share the domain model, the exercise types, grading and the rendering core, so a teacher's preview and a child's exercise render through the same code. All data access goes through one repository layer over PostgreSQL. A separate WebSocket service distributes live lesson state.

<figure class="wide arch">
<picture>
<source media="(max-width:600px)" srcset="/images/projects/edulini-architecture-portrait.svg" width="400" height="652" />
<img src="/images/projects/edulini-architecture.svg" alt="Architecture: teacher and student applications on a shared core, a repository layer over PostgreSQL, and a separate WebSocket service that broadcasts after each database write. Details follow in the text." width="760" height="540" loading="lazy" />
</picture>
</figure>

## Engineering challenges

### Privacy by design

Children's names never reach the server. They are stored only in the teacher's browser, while the server keeps learning data under opaque identifiers. Directly identifying information stays apart from learning data by construction, so documents that carry names, such as printable PDFs, are generated in the browser.

### Offline resilience

School Wi-Fi is unreliable and tablets are shared. Answers go into a persistent local queue and are synchronized idempotently, so a replay never counts twice, and the server grades every answer itself. The queue survives dropped connections, closed tabs and a child handing the tablet to the next one. A page still needs a connection to load, but locally queued answers can be synchronized once connectivity returns.

### Adaptive layout engine

Children should never have to scroll. A custom, rule-based layout engine fits each exercise to phones, tablets and desktops, in either orientation and with the on-screen keyboard open. Every exercise type declares its size, and a fixed order decides what gives way when space runs short. The decisions are deterministic and covered by automated tests, including browser tests that rotate the screen mid-exercise.

### Realtime architecture

Live lessons run on a dedicated WebSocket service. Persistent lesson state is written to PostgreSQL first and broadcast afterwards, so clients that join late or reconnect read the correct state from the database. Frequent status updates are batched per class, while teacher commands go out at once.

## Engineering quality

- Architecture decisions are recorded as ADRs.
- Tests run at four levels: unit, component, integration against a real PostgreSQL database, and Playwright end-to-end tests against a production build.
- A local quality gate runs type checks, tests and builds before code lands.
- Exercise types live in exhaustively typed registries: a type that is not wired everywhere does not compile.
- Releases run through a scripted, gated deployment with a database backup and post-deploy checks.
- Prometheus and Grafana monitor the application, host and database.

<p class="panel">
<span><b>16</b> exercise types</span>
<span><b>116</b> architecture decision records</span>
<span><b>580</b> automated test files</span>
<span><b>Alpha</b> in classroom use</span>
<span class="asof">Repository state of November 27, 2026. Test files counted, not test runs.</span>
</p>

## Towards agentic software engineering

EDULINI is where our first structured approaches to AI-assisted development took shape: an architecture charter, documentation that agents can navigate, and review checklists. I developed these ideas further in [SystemPrinter](/projects/systemprinter/), my own separate project. Its processes now flow back into EDULINI: specialized agents work in isolated worktrees, agent-generated changes pass through review and quality gates, and a human approves every merge and release. The first development tasks orchestrated from outside the repository have been carried out. The full automated connection is still being built.
