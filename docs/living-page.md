# The living page

The home page (`/`) shows João as a body made of his own data, under a sentence with two words to
change: "Get to know **João** by **heart**". Clicking a word moves it on to the next, in the order of `views.ts`,
and rearranges the same marks into a chart.
The aim is that someone who closes the page feels they know him a little.

## How it fits together

- `src/lib/living.ts` gathers the data: `content/work.yaml`, `data/photos.db` and the published articles.
- `src/components/living/views.ts` lists the subjects and the ways to see them. Each pair has an address, `/?know=work&by=skill`.
    Each way also has its text: a sentence or two and at most two links, always shown under the title.
- `scene.ts` says where every mark goes for a view and a size, and `engine.ts` moves and draws them.
- `living.tsx` holds the sentence, the labels and whatever a view has beside the canvas; `mark.tsx`
    holds the subjects' small signs.
- `subject-nav.tsx` is the site's menu: every subject with its mark, in the bar (`site-header.tsx`) that
    all pages outside the house share. A plain page's subject comes from its address (`subjectOf`).
- `src/app/page.tsx` adds the same content as a plain list under it. Screen readers, search engines
    and AI agents read that list and `/llms.txt`, so **anything new on the canvas goes in the list too**.

To add a view: add it to `views.ts`, give it a case in `sceneFor` (and in `Panel` if it needs more
than its text), and describe it in `DESCRIPTIONS`.

## Colours

Each colour has one meaning. The plain pages share the palette (`.site` in `globals.css`).

| Colour | Meaning |
| --- | --- |
| Ink `#16213a` | Work and words; `#8a93a8` for roles added to a job |
| Blue, five tints from `#c3d3f1` to `#122f73` | Photography, lighter for brighter pictures; `#1b46a8` also marks links |
| Green `#2a9d6f` | The home server |
| Yellow `#f2bd3a` | Acultura-te, and the events it has worked on |
| Violet `#a06bd6` | The House |

The green, yellow and violet are too light for text; `views.ts` has a darker one of each for the sentence.

Headings use Anybody at 88% width, and everything else Hanken Grotesk.

## Rules

- Events are thin outlines outside the body, because João didn't attend them. Only Acultura-te's work on them is yellow.
- The articles were written with AI, and the pages that list or show them say so.
- Work is the largest part of the body.
- A skill's bar covers the roles that list it as a tag in `content/work.yaml`, and any other job whose outcome names it.
- Movement stops with the Pause button, off screen, and with reduced motion.
- The numbers for the home server and the events are written in `living.tsx` and `scene.ts`; they aren't live.
