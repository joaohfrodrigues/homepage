import { config, collection, fields, singleton } from '@keystatic/core'

// Use local file storage during development so the admin UI reads and writes
// the repo's content directly. Only switch to GitHub-backed storage in
// production builds, where editing happens through the GitHub App OAuth flow.
//
// This must branch on NODE_ENV alone (not on credential presence) because
// keystatic.config.ts is imported by a client component (src/app/keystatic).
// Non-NEXT_PUBLIC_ env vars are undefined in the browser bundle, so gating on
// them made the client and server disagree on storage kind in production.
const useGitHubStorage = process.env.NODE_ENV !== 'development'

/** Which project it is: the plain list adds the events' count to `posters` and the game's link to `house`. */
const picture = <const Names extends readonly [string, ...string[]]>(names: Names, defaultValue: Names[number]) =>
  fields.select({
    label: 'Picture',
    options: names.map((value) => ({ label: value, value })) as { label: string; value: Names[number] }[],
    defaultValue,
  })

export default config({
  storage: useGitHubStorage
    ? {
        kind: 'github',
        repo: {
          owner: 'joaohfrodrigues',
          name: 'homepage',
        },
      }
    : { kind: 'local' },

  ui: {
    brand: { name: 'joaohfrodrigues.com' },
  },

  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'content/projects/*',
      format: { contentField: 'body' },
      columns: ['status', 'order'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        description: fields.text({ label: 'Description', multiline: true }),
        coverImage: fields.image({
          label: 'Cover Image',
          directory: 'public/images/projects',
          publicPath: '/images/projects/',
        }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Active', value: 'active' },
            { label: 'Archived', value: 'archived' },
          ],
          defaultValue: 'active',
        }),
        order: fields.number({ label: 'Display Order', defaultValue: 99 }),
        body: fields.document({
          label: 'Introduction',
          formatting: true,
          dividers: true,
          links: true,
          images: {
            directory: 'public/images/projects',
            publicPath: '/images/projects/',
          },
        }),
      },
    }),

    articles: collection({
      label: 'Guide chapters',
      slugField: 'title',
      path: 'content/articles/*',
      format: { contentField: 'body' },
      columns: ['project', 'chapter', 'draft'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        publishedAt: fields.date({ label: 'Published at', description: 'Hidden until this day' }),
        updatedAt: fields.date({ label: 'Updated at', description: 'The last change a reader would notice' }),
        description: fields.text({ label: 'Description', multiline: true }),
        project: fields.relationship({
          label: 'Project',
          collection: 'projects',
          description: 'The guide it belongs to',
          validation: { isRequired: true },
        }),
        chapter: fields.integer({ label: 'Chapter', description: 'Its place in the guide' }),
        draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
        body: fields.document({
          label: 'Content',
          formatting: true,
          dividers: true,
          links: true,
          images: {
            directory: 'public/images/articles',
            publicPath: '/images/articles/',
          },
        }),
      },
    }),

    changelog: collection({
      label: 'Changelog',
      slugField: 'week',
      path: 'content/changelog/*',
      format: { data: 'yaml' },
      schema: {
        week: fields.slug({ name: { label: 'Week', description: 'Its Monday, e.g. 2026-12-28. Skip weeks with nothing interesting.' } }),
        changes: fields.array(
          fields.object({
            project: fields.relationship({ label: 'Project', collection: 'projects', validation: { isRequired: true } }),
            text: fields.text({ label: 'What changed', multiline: true }),
            chapter: fields.relationship({ label: 'Chapter', collection: 'articles', description: 'The chapter that explains it, if any' }),
          }),
          { label: 'Changes', itemLabel: (props) => props.fields.text.value || 'Change' }
        ),
      },
    }),
  },

  singletons: {
    // The home page: experience, projects, stack.
    work: singleton({
      label: 'Work',
      path: 'content/work',
      schema: {
        headline: fields.text({ label: 'Headline', description: 'One line under the title, e.g. "Data Engineer · Lisbon"' }),
        claim: fields.text({ label: 'Claim', description: 'One sentence beside the name on the landing page' }),
        summary: fields.text({ label: 'Summary', multiline: true, description: 'Two or three sentences: role, domain, strengths' }),
        availability: fields.text({
          label: 'Availability',
          description: 'Shown as a badge, e.g. "Open to senior data engineering roles". Leave empty to hide it.',
        }),
        cvUrl: fields.text({ label: 'CV link', description: 'A path under public/ (e.g. /files/cv.pdf) or a full URL. Left empty, the CV stays off the site.' }),
        email: fields.text({ label: 'Email', description: 'Empty leaves contact to LinkedIn and GitHub' }),
        experience: fields.array(
          fields.object({
            role: fields.text({ label: 'Role' }),
            company: fields.text({ label: 'Company' }),
            period: fields.text({ label: 'Period', description: 'e.g. "May 2022 – now". The landing page draws its timeline from these.' }),
            current: fields.checkbox({ label: 'Current job', defaultValue: false }),
            outcome: fields.text({ label: 'What I did', multiline: true }),
            tags: fields.array(fields.text({ label: 'Skill' }), { label: 'Key skills' }),
            addedRoles: fields.array(
              fields.object({
                role: fields.text({ label: 'Role' }),
                period: fields.text({ label: 'Period' }),
                outcome: fields.text({ label: 'What I did', multiline: true }),
              }),
              {
                label: 'Added roles',
                description: 'Held on top of this one, like Scrum Master',
                itemLabel: (props) => props.fields.role.value || 'Role',
              }
            ),
          }),
          { label: 'Experience', itemLabel: (props) => props.fields.role.value || 'Role' }
        ),
        stack: fields.array(
          fields.object({
            group: fields.text({ label: 'Group', description: 'e.g. "Data", "Cloud"' }),
            items: fields.text({ label: 'Tools', description: 'Comma-separated' }),
          }),
          { label: 'Stack', itemLabel: (props) => props.fields.group.value || 'Group' }
        ),
        projects: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            blurb: fields.text({ label: 'What’s interesting', multiline: true }),
            tags: fields.array(fields.text({ label: 'Technology' }), { label: 'Technologies' }),
            picture: picture(['posters', 'raspberry-pi', 'house'], 'posters'),
            href: fields.text({ label: 'Link', description: 'The write-up or page on this site' }),
            linkLabel: fields.text({ label: 'Link text', description: 'e.g. "Read how it works"' }),
            siteUrl: fields.text({ label: 'Live site', description: 'Adds a "Visit" button. Leave empty for none.' }),
          }),
          { label: 'Selected projects', itemLabel: (props) => props.fields.title.value || 'Project' }
        ),
        education: fields.array(
          fields.object({
            degree: fields.text({ label: 'Degree' }),
            school: fields.text({ label: 'School' }),
            period: fields.text({ label: 'Period' }),
            note: fields.text({ label: 'Note', multiline: true }),
          }),
          { label: 'Education', itemLabel: (props) => props.fields.degree.value || 'Degree' }
        ),
        certifications: fields.array(fields.text({ label: 'Certification' }), {
          label: 'Certifications',
          itemLabel: (props) => props.value || 'Certification',
        }),
      },
    }),
  },
})
