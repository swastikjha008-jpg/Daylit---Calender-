<p align="center">
  <img src="public/logo.svg" width="72" alt="Daylit logo: a calendar with the sun rising over its horizon" />
</p>

<h1 align="center">Daylit</h1>
<p align="center"><strong>A calendar that feels alive.</strong></p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" />
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white" />
  <img alt="Framer Motion" src="https://img.shields.io/badge/Framer%20Motion-ff0055?logo=framer&logoColor=white" />
  <img alt="Local first" src="https://img.shields.io/badge/data-local--first-ff7a45" />
</p>

Daylit is a private, local-first calendar. Open a special day and the whole card celebrates: Christmas turns it into a snowy night, New Year's Eve into fireworks, Holi into clouds of colour. Around that sits everything you need to plan a day: events, notes, a daily to-do list, live countdowns and a real-time clock.

There is no account, no database and no API key. Your data stays in your browser.

## Screenshots

These are real captures of the running app, with sample data entered.

| Light | Dark |
| --- | --- |
| ![Daylit in light mode](docs/screenshots/desktop-light.png) | ![Daylit in dark mode](docs/screenshots/desktop-dark.png) |

| Christmas | New Year's Eve |
| --- | --- |
| ![Christmas Day turns the calendar into a snowy night](docs/screenshots/celebration-christmas.png) | ![New Year's Eve fireworks](docs/screenshots/celebration-fireworks.png) |

| Daily tasks | Phone |
| --- | --- |
| ![Task list with progress](docs/screenshots/tasks.png) | <img src="docs/screenshots/mobile-details.png" width="260" alt="Day details as a bottom sheet on a phone" /> |

## Features

- **Celebrations.** All 18 original effects (snow, fireworks, confetti, hearts, bats, lights, colour powder, petals, balloons, prank, lanterns, crescent, candles, kites, eggs, bonfire, splash, glitter), their festival icons and soft synthesised sounds, exactly as the upstream component draws them. Reduced motion is respected.
- **Large, responsive calendar.** Fills most of the page, with event titles inside the cells on wide screens and compact marks on small ones. Month and year picker, previous and next month, Today, Sunday or Monday week start.
- **Events.** Title, description, start and end time or all day, eight categories, colours, and an optional celebration for any event (a birthday can release balloons). Add an optional countdown that follows the event.
- **Notes.** Several per day, pinning, editing, deleting.
- **Daily tasks.** Quick add, priorities (shown with a word and a shape, never colour alone), complete, edit, reorder, move unfinished tasks to another day, filters and a progress bar.
- **Live countdowns.** Computed from an absolute timestamp, so they stay right after a refresh, a sleeping laptop or a background tab. Pin them, link them to events, and optionally celebrate when they reach zero (once, only if Daylit was open).
- **Live clock.** Device time zone, 12 or 24 hour, optional seconds, and the calendar's "today" rolls over at local midnight.
- **Themes and settings.** Light, dark or system. Sound and volume, autoplay tour, clock, week start, completed tasks. All persist, with a reset button.
- **Your data.** Export a JSON backup, or erase everything, from Settings.

## Tech stack

Next.js (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Radix primitives in a shadcn/ui style · Framer Motion · Lucide · Geist Sans and Mono · LocalStorage · pnpm · Vitest.

## Getting started

You need Node 20.9 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

No environment variables are required. Optionally copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_GITHUB_URL` so the header and footer link to your repository.

### Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Unit and integration tests (Vitest) |

### Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel choose **Add New → Project** and import the repository. Vercel detects Next.js and pnpm on its own; leave every setting at its default.
3. (Optional) Add `NEXT_PUBLIC_GITHUB_URL` under **Environment Variables**.
4. Deploy. There is nothing else to configure: no database, no keys.

Or from the terminal: `pnpm dlx vercel`.

## How it is built

```
app/                    layout (fonts, no-flash theme script), page, design tokens
components/ui/          shadcn-style primitives + magic-calendar.tsx (upstream, lightly extended)
components/layout/      header, footer, workspace, app shell, storage banner
components/calendar/    calendar workspace, month/year picker, day marks, day details panel
components/events|notes|tasks|countdown/   each feature's cards, lists and dialogs
components/clock/       live clock
components/settings/    settings dialog, theme and sound toggles
hooks/                  one hook per feature, the shared clock, preferences, calendar controller
lib/                    date, countdown, task and calendar maths; storage; validation; constants
types/                  record types
tests/                  unit and integration tests
```

Decisions worth knowing:

- **One clock.** A single timer, aligned to the second, feeds the live clock and every countdown. Components subscribe to a derived value (the local date, the current second), so the calendar re-renders only when its date changes, never on a tick. A browser check confirmed zero DOM changes inside the calendar over several seconds of ticking.
- **Animations are isolated.** The upstream engine keeps its effects in refs. Editing events, notes or tasks re-renders the calendar's marks but never restarts or replays an effect. Personal celebrations are handed to the same engine as extra "moments", so there is no second engine.
- **Local first, with a seam.** Everything goes through `lib/storage.ts` (versioned keys `daylit:*:v1`, validated on load, never written on load, never touched on the server). Records that cannot be read are copied to a `…:backup` key and the app says so, rather than deleting them. A full disk or blocked storage shows a banner. Swapping LocalStorage for a database later means replacing that one file.
- **Dates are local.** Date-specific records use local `YYYY-MM-DD` keys, so nothing shifts across UTC. Countdowns store absolute timestamps; a date-only target is the start of that local day.
- **Accessibility.** Labelled forms, focus-managed dialogs, confirm-before-delete, keyboard calendar navigation (arrow keys, from the upstream component), day labels that include "2 events, 3 of 5 tasks done", and no ticking live regions.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first.

## Upstream component and attribution

The calendar and all of its celebrations come from the **Magic Calendar** component (`components/ui/magic-calendar.tsx`). Daylit's changes to it are small, additive and marked with `[daylit]` comments (see [NOTICE.md](NOTICE.md) for the full list). With none of the new props set it behaves exactly as upstream.

**Licence status of the upstream file: unverified.** The source that was provided did not include an author, a licence or a copyright notice, so this repository cannot say who wrote it or under what terms it may be redistributed. Before you publish this repository, confirm the licence with the component's source and add the required notice to `NOTICE.md`. See that file for details.

## License

Daylit's own code is released under the [MIT License](LICENSE). The MIT licence does **not** cover `components/ui/magic-calendar.tsx`, which remains under its upstream terms (see above).
