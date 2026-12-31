# Guides and changelog

Each project has one guide at `/writing/projects/<project>` that says how it works **today**. When the
project changes, change the guide; don't write a new article about it. The changelog, at
`/writing/changelog`, is where "what changed" goes.

| What | Where | Notes |
| --- | --- | --- |
| Guide | `content/projects/<project>.mdoc` | Title and introduction. `order` sets its place in the list |
| Chapter | `content/articles/<slug>.mdoc` | Needs a `project`; `chapter` sets its place in the guide |
| Changelog | `content/changelog/<Monday>.yaml` | One file per week, named after its Monday |

## Changing a guide

1. Correct the chapter in place, so that it reads as if it had always been so. Add a chapter only for a
    subject that no other covers.
2. Set `updatedAt` to today if a reader would notice the change. Keep `publishedAt` and the file name,
    which is its address.
3. Review the project's animation: its views' texts in `views.ts`, what they draw (`scene.ts`, `engine.ts`,
    `server-map.ts`) and its steps in `story.tsx`. Fix whatever the change made wrong. See
    [living-page.md](./living-page.md).
4. If it is interesting, add it to the week's changelog file: one or two sentences, and the chapter that
    explains it. Skip weeks with nothing interesting.

Drafts and chapters with a future `publishedAt` stay hidden. The guides were written with AI, and the
pages say so. `/writing` lists every guide: outside the house it is the living page opened on the guides.
