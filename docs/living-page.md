# The living page

The home page (`/`) shows João as a body made of his own data, under a sentence with two words to
change: "Get to know **João** by **heart**". Clicking a word moves it on to the next, in the order of `views.ts`,
and rearranges the same marks into a chart.
The aim is that someone who closes the page feels they know him a little.

## How it fits together

- `src/lib/living.ts` gathers the data: `content/work.yaml`, `data/photos.db`, the published guide chapters and
    Acultura-te's event counts.
- `src/components/living/views.ts` lists the subjects and the ways to see them. Each pair has an address,
    `/?know=work&by=skill`, or a subject's own `path`, such as `/projects/homelab?by=app`, `/photography` or
    `/writing`. All can be shared directly.
    Each way also has its text: a sentence or two and at most two links, always shown under the title.
- `scene.ts` says where every mark goes for a view and a size, and `engine.ts` moves and draws them.
- `living.tsx` holds the sentence, the labels and whatever a view has beside the canvas; `mark.tsx`
    holds the subjects' small signs.
- `subject-nav.tsx` is the site's menu: every subject with its mark, in the bar (`site-header.tsx`) that
    all pages outside the house share. A plain page's subject comes from its address (`subjectOf`).
- `living-page.tsx` is the page's content, for `/`, `/projects/<slug>`, `/photography` and `/writing`. Moving between
    them keeps the same canvas, so link to a subject with `SubjectLink`, not a plain `Link`.
- Under the view comes the subject in words, each with only its own. Screen readers, search engines and AI agents
    read these and `/llms.txt`, so **anything new on the canvas goes there too**.
  - `words.tsx`: everything, as the plain list, for João; experience, skills and education for his work.
  - `story.tsx`: a project's steps, a picture and its guide.
  - `gallery.tsx`: the photography's selected work, albums and gallery.
  - `guides.tsx`: every guide's chapters and the latest changes.
- `server-map.ts` has the home server's parts, their connections and the agent's steps, for the canvas, the story
    and `/llms.txt`.
- The right and left arrow keys and a swipe do the same as a click on the first word, both ways. That word nudges
    once, for a visitor who hasn't moved on after five seconds (remembered in `localStorage`).

To add a view: add it to `views.ts`, give it a case in `sceneFor` (and in `Panel` if it needs more
than its text), and describe it in `DESCRIPTIONS`.

## The skeleton

Every page outside the house has the same four parts, so that nothing jumps from one to the next:

1. The bar, with the subjects as the menu (`site-header.tsx`).
2. A title and, under it, a sentence with its links.
3. Sections, with their name in the first quarter and their content in the rest.
4. The foot, with the same subjects as the bar (`site-footer.tsx`).

`site-frame.tsx` has the bar and the foot. `site-page.tsx` has `SitePage`, the title and text of a page
without a drawing (an album, a photograph, a guide, a chapter, the changelog, the 404), and `Section`. The
living page uses the same `Section` and styles (`site.module.css`), so change sizes and spacing there, not in
a page.

## Live data

| What | Where it comes from | How fresh | Without it |
| --- | --- | --- | --- |
| Events, by category | `src/lib/events.ts`, from the two public files Acultura-te publishes after its import | An hour | About 3,000 dots, and no numbers |
| The server's heartbeat | `/api/pulse`, from a Healthchecks badge (`SERVER_STATUS_BADGE_URL`) | A minute | It beats, and nothing says it is up |

When the monitor says the server is down, the body stops beating. `/api/pulse` passes on only `up`, `down` or `null`:
the badge's address stays on the server.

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
- The guides were written with AI, and the pages that list or show them say so.
- A subject's `words` in `views.ts` are João's own. Only he adds to them or changes them.
- When a project's guide changes, check its views and story too: see [guides.md](./guides.md).
- Work is the largest part of the body.
- A skill's bar covers the roles that list it as a tag in `content/work.yaml`, and any other job whose outcome names it.
- Movement stops with the Pause button, off screen, and with reduced motion.
- The home server's views by app and by agent show how it works, not its state: they never say which app is down.
    They name only the parts João chose, with no addresses, ports or security details.
- The home server's other numbers (checks, backups, services, disks) are written in `views.ts` and
    `engine.ts`; they aren't live.
