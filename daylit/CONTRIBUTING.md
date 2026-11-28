# Contributing to Daylit

Thanks for helping. Daylit is small on purpose: local-first, no accounts, no API keys, few dependencies.

## Set up

```bash
pnpm install
pnpm dev
```

Before you open a pull request, run all of these and make sure they pass:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Ground rules

- **Protect the celebrations.** They are Daylit's personality. Don't remove, simplify or replace an effect, a sound or a transition. Changes to `components/ui/magic-calendar.tsx` must be additive, optional, marked `[daylit]` and listed in `NOTICE.md`. Please don't reformat that file.
- **No second animation engine.** Personal celebrations go through the existing effect types.
- **Keep the calendar calm.** Clock and countdown ticks must never re-render the calendar; edits must never restart an effect. If you add a subscription, subscribe to a derived value.
- **All persistence goes through `lib/storage.ts`.** Validate what you read, never write on load, never touch storage on the server, and never silently drop data.
- **Dates are local.** Use the helpers in `lib/date-utils.ts`; don't build date keys from `toISOString()`.
- **Accessibility is a feature.** Label every control, manage focus in dialogs, confirm destructive actions, don't use colour as the only signal, and respect reduced motion.
- **Think before adding a dependency.** Prefer a few lines of code.

## Tests

Put tests in `tests/`. Pure logic gets unit tests; anything that touches the stores gets a test using the in-memory storage adapter (see `tests/storage.test.ts`). A bug fix should come with a test that fails without it.

## Pull requests

Keep them focused, describe what changed and why, and include a screenshot for visual changes in light and dark mode.

By contributing you agree that your contribution is released under the project's MIT licence (this does not apply to the upstream component; see `NOTICE.md`).
