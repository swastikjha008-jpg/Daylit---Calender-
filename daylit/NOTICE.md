# Notice: upstream component

## Magic Calendar (`components/ui/magic-calendar.tsx`)

Daylit is built around the Magic Calendar React component: its month card, 18 celebration effects, festival data and icons, synthesised sound engine and transitions.

### Licence and author: not verified

The copy of the component that was supplied for this project contained **no author name, no licence text and no copyright header**. Public availability of source code is not a licence, so:

- this repository does **not** claim any right to redistribute `components/ui/magic-calendar.tsx`;
- the MIT licence in `LICENSE` applies to Daylit's own code only;
- the original author is not named here because the supplied file does not name them, and one has not been guessed.

**Before publishing or distributing this repository, someone needs to:**

1. Find where the component was obtained and read its licence.
2. Add the author, source URL and licence text (or the required notice) below.
3. If the licence does not allow redistribution, remove the file and ask the author for permission, or replace it.

```
Author:   (to be confirmed)
Source:   (to be confirmed)
Licence:  (to be confirmed)
```

### Changes Daylit made to the component

The upstream file was kept as it was, except for additive, optional changes, each marked `[daylit]` in the source. Every celebration effect, particle system, sound, easing and duration is untouched.

| Change | Why |
| --- | --- |
| New optional props: `fluid`, `dark`, `todayKey`, `onSelectDate`, `renderDayExtra`, `getDayLabel`, `renderHeaderControls`, `handleRef` | Let Daylit enlarge the card, theme it, roll "today" over at midnight, draw marks in the cells, and drive it from outside |
| `fluid` layout classes and a grid that draws only the weeks a month needs | Fill the page instead of a fixed 400 px card (real layout, not CSS scaling) |
| Whole day cell is clickable in `fluid` mode | Larger target on a large grid |
| `dark` colours (`onDark`) | A dark appearance on days without a celebration scene; scenes keep their own look |
| Exported `festivalsOn()` helper and the `MagicCalendarHandle`, `DayExtraContext` types | Show a day's built-in festivals in the side panel |
| `moments` default is a constant instead of a new `[]` each render | Avoids needless recomputation |

Without any of the new props, the component renders and behaves as the original.

ESLint ignores this file (`eslint.config.mjs`) so the upstream code is not reformatted or rewritten.
